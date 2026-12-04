begin;

alter table public.order_deliveries add column courier_name text;

create table noormarket_private.courier_links (
  order_id uuid primary key references public.orders(id) on delete cascade,
  secret_hash bytea not null unique,
  courier_name text not null check (char_length(btrim(courier_name)) between 1 and 100),
  failed_attempts integer not null default 0,
  expires_at timestamptz not null
);

create function public.issue_courier_link(target_order uuid, courier text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  token text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
begin
  if o.stage <> 'ready' then raise exception 'Order is not ready'; end if;
  if not exists (select from noormarket_private.order_links l where l.order_id = o.id and l.expires_at > now()) then
    raise exception 'Customer delivery code unavailable';
  end if;
  insert into noormarket_private.courier_links(order_id, secret_hash, courier_name, expires_at)
    values (o.id, sha256(convert_to(token, 'UTF8')), btrim(courier), now() + interval '72 hours')
  on conflict (order_id) do update set secret_hash = excluded.secret_hash, courier_name = excluded.courier_name,
    failed_attempts = 0, expires_at = excluded.expires_at;
  return token;
end;
$$;

create function noormarket_private.courier_order(token text)
returns uuid language sql stable set search_path = '' as $$
  select order_id from noormarket_private.courier_links
    where length(token) = 64 and secret_hash = sha256(convert_to(token, 'UTF8')) and expires_at > now()
$$;

create function public.read_courier_link(token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'shop', w.name, 'customer', case when o.stage = 'ready' then o.customer end,
    'phone', case when o.stage = 'ready' then o.phone end, 'address', case when o.stage = 'ready' then o.address end,
    'delivered', o.stage = 'delivered',
    'cashDue', case when exists (select from public.wave_checkouts c where c.order_id = o.id and c.settled_at is null)
      then 0 else o.total_xof - noormarket_private.received(o.id) end
  )
  from public.orders o join public.workspaces w on w.id = o.workspace_id
  where o.id = noormarket_private.courier_order(token)
$$;

create function noormarket_private.apply_delivery(order_id uuid, actor uuid, courier text, cash_collected integer)
returns void language plpgsql set search_path = '' as $$
begin
  insert into public.order_deliveries(order_id, recorded_by, cash_collected_xof, courier_name)
    values ($1, actor, cash_collected, courier);
  update public.orders set stage = 'delivered', stage_changed_at = now() where id = $1;
end;
$$;

create function noormarket_private.valid_delivery(o public.orders, code text, cash_collected integer)
returns boolean language sql stable set search_path = '' as $$
  select o.stage = 'ready' and cash_collected is not null and cash_collected >= 0 and
    cash_collected <= o.total_xof - noormarket_private.received(o.id) and
    exists (select from noormarket_private.order_links l where l.order_id = o.id
      and l.expires_at > now() and l.delivery_code = upper(btrim(code))) and
    (cash_collected = 0 or not exists (select from public.wave_checkouts c
      where c.order_id = o.id and c.settled_at is null))
$$;

create or replace function public.confirm_order_delivery(target_order uuid, code text, cash_collected integer)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders := noormarket_private.lock_member_order(target_order);
begin
  if not noormarket_private.valid_delivery(o, code, cash_collected) then
    raise exception 'Invalid delivery confirmation' using errcode = '22023';
  end if;
  perform noormarket_private.apply_delivery(o.id, auth.uid(), null, cash_collected);
end;
$$;

create function public.confirm_courier_delivery(token text, code text, cash_collected integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  target uuid := noormarket_private.courier_order(token);
  o public.orders%rowtype;
  link noormarket_private.courier_links%rowtype;
begin
  select * into o from public.orders where id = target for update;
  if not found or noormarket_private.courier_order(token) is distinct from target then return false; end if;
  select * into link from noormarket_private.courier_links where order_id = target;
  if link.failed_attempts >= 10 or o.stage <> 'ready' then return false; end if;
  if not noormarket_private.valid_delivery(o, code, cash_collected) then
    update noormarket_private.courier_links set failed_attempts = failed_attempts + 1 where order_id = target;
    return false;
  end if;
  perform noormarket_private.apply_delivery(o.id, null, link.courier_name, cash_collected);
  return true;
end;
$$;

revoke all on function public.issue_courier_link(uuid, text), public.read_courier_link(text),
  public.confirm_courier_delivery(text, text, integer) from public, anon, authenticated;
grant execute on function public.issue_courier_link(uuid, text) to authenticated;
grant execute on function public.read_courier_link(text), public.confirm_courier_delivery(text, text, integer) to anon, authenticated;

commit;
