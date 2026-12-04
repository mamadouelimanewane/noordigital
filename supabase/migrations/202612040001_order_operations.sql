begin;

alter table public.orders add column assigned_to uuid references auth.users(id) on delete set null;
alter table public.orders add column stage_changed_at timestamptz;
alter table public.order_receipts drop constraint order_receipts_method_check;
alter table public.order_receipts add constraint order_receipts_method_check
  check (method in ('cash', 'external_transfer', 'wave'));
create unique index order_receipts_wave_reference on public.order_receipts(reference) where method = 'wave';

create schema if not exists noormarket_private;
revoke all on schema noormarket_private from public, anon, authenticated;

create table noormarket_private.order_links (
  order_id uuid primary key references public.orders(id) on delete cascade,
  secret_hash bytea not null unique,
  delivery_code text not null,
  expires_at timestamptz not null
);

create table public.order_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  kind text not null check (kind in ('address', 'change', 'help')),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null
);

create table public.order_deliveries (
  order_id uuid primary key references public.orders(id) on delete cascade,
  delivered_at timestamptz not null default now(),
  recorded_by uuid references auth.users(id) on delete set null,
  cash_collected_xof integer not null check (cash_collected_xof >= 0),
  cash_handed_over_at timestamptz,
  cash_handed_over_by uuid references auth.users(id) on delete set null
);

create table public.wave_checkouts (
  order_id uuid primary key references public.orders(id) on delete cascade,
  request_id uuid not null unique default gen_random_uuid(),
  session_id text unique,
  amount_xof integer not null check (amount_xof > 0),
  launch_url text,
  expires_at timestamptz,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.order_requests enable row level security;
alter table public.order_deliveries enable row level security;
alter table public.wave_checkouts enable row level security;
revoke all on public.order_requests, public.order_deliveries, public.wave_checkouts from public, anon, authenticated;
grant select on public.order_requests, public.order_deliveries to authenticated;
create policy read_order_requests on public.order_requests for select to authenticated
  using (exists (select from public.orders o where o.id = order_id));
create policy read_order_deliveries on public.order_deliveries for select to authenticated
  using (exists (select from public.orders o where o.id = order_id));
create index order_requests_order on public.order_requests(order_id);

-- A row lock serializes all operational changes for one order.
create function noormarket_private.lock_member_order(target_order uuid)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare order_row public.orders%rowtype;
begin
  select o.* into order_row from public.orders o where o.id = target_order and exists (
    select from public.workspace_members m where m.workspace_id = o.workspace_id and m.user_id = auth.uid()
  ) for update;
  if not found then raise exception 'Order unavailable' using errcode = '42501'; end if;
  return order_row;
end;
$$;

create function noormarket_private.received(target_order uuid)
returns bigint language sql stable set search_path = '' as $$
  select coalesce(sum(r.amount_xof), 0) from public.order_receipts r where r.order_id = target_order
$$;

create function public.assign_order(target_order uuid, take_order boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders := noormarket_private.lock_member_order(target_order);
begin
  if o.assigned_to is not null and o.assigned_to <> auth.uid() then
    raise exception 'Order already assigned' using errcode = '22023';
  end if;
  update public.orders set assigned_to = case when take_order then auth.uid() end where id = o.id;
end;
$$;

create function public.issue_order_link(target_order uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  token text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  code text := upper(left(gen_random_uuid()::text, 8));
begin
  if o.stage not in ('confirmed', 'ready', 'delivered') then raise exception 'Confirm order first'; end if;
  insert into noormarket_private.order_links values (o.id, sha256(convert_to(token, 'UTF8')), code, now() + interval '30 days')
  on conflict (order_id) do update set secret_hash = excluded.secret_hash,
    delivery_code = excluded.delivery_code, expires_at = excluded.expires_at;
  return token;
end;
$$;

create function noormarket_private.order_for_token(token text)
returns uuid language sql stable set search_path = '' as $$
  select l.order_id from noormarket_private.order_links l
    where length(token) = 64 and l.secret_hash = sha256(convert_to(token, 'UTF8')) and l.expires_at > now()
$$;

create function public.read_order_link(token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'shop', w.name, 'items', o.items, 'address', o.address, 'stage', o.stage,
    'total', o.total_xof, 'received', noormarket_private.received(o.id),
    'deliveryCode', case when o.stage = 'ready' then l.delivery_code end,
    'paymentUrl', case when c.expires_at > now() and c.amount_xof = o.total_xof - noormarket_private.received(o.id)
      then c.launch_url end,
    'openRequest', exists (select from public.order_requests r where r.order_id = o.id and r.resolved_at is null)
  )
  from public.orders o join public.workspaces w on w.id = o.workspace_id
  join noormarket_private.order_links l on l.order_id = o.id
  left join public.wave_checkouts c on c.order_id = o.id
  where o.id = noormarket_private.order_for_token(token)
$$;

create function public.request_order_help(token text, request_kind text, details text)
returns void language plpgsql security definer set search_path = '' as $$
declare target uuid := noormarket_private.order_for_token(token);
begin
  perform 1 from public.orders where id = target for update;
  if not found or noormarket_private.order_for_token(token) is distinct from target then
    raise exception 'Order unavailable' using errcode = '42501';
  end if;
  if exists (select from public.order_requests where order_id = target and resolved_at is null) then
    raise exception 'Request already pending' using errcode = '22023';
  end if;
  insert into public.order_requests(order_id, kind, message) values (target, request_kind, btrim(details));
end;
$$;

create function public.resolve_order_request(target_order uuid, request_id uuid, apply_address boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  r public.order_requests%rowtype;
begin
  select * into r from public.order_requests where id = request_id and order_id = o.id and resolved_at is null;
  if not found then raise exception 'Request already handled' using errcode = '22023'; end if;
  if apply_address then
    if r.kind <> 'address' or o.stage not in ('draft', 'confirmed') then
      raise exception 'Address can no longer be changed' using errcode = '22023';
    end if;
    update public.orders set address = r.message where id = o.id;
  end if;
  update public.order_requests set resolved_at = now(), resolved_by = auth.uid() where id = r.id;
end;
$$;

create or replace function public.advance_order(target_order uuid, expected_stage text)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders := noormarket_private.lock_member_order(target_order);
begin
  if o.stage is distinct from expected_stage or o.stage not in ('draft', 'confirmed') then
    raise exception 'Order stage changed' using errcode = '22023';
  end if;
  if o.stage = 'confirmed' and btrim(o.address) = '' then
    raise exception 'Delivery address required' using errcode = '22023';
  end if;
  update public.orders set stage = case o.stage when 'draft' then 'confirmed' else 'ready' end,
    stage_changed_at = now() where id = o.id;
end;
$$;

create function public.confirm_order_delivery(target_order uuid, code text, cash_collected integer)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders := noormarket_private.lock_member_order(target_order);
begin
  if o.stage <> 'ready' or cash_collected is null or cash_collected < 0 or
    cash_collected > o.total_xof - noormarket_private.received(o.id) or
    not exists (select from noormarket_private.order_links l where l.order_id = o.id
      and l.expires_at > now() and l.delivery_code = upper(btrim(code))) then
    raise exception 'Invalid delivery confirmation' using errcode = '22023';
  end if;
  if cash_collected > 0 and exists (select from public.wave_checkouts c where c.order_id = o.id
    and c.settled_at is null) then
    raise exception 'Wave checkout pending' using errcode = '22023';
  end if;
  insert into public.order_deliveries(order_id, recorded_by, cash_collected_xof) values (o.id, auth.uid(), cash_collected);
  update public.orders set stage = 'delivered', stage_changed_at = now() where id = o.id;
end;
$$;

create function public.confirm_cash_handover(target_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  d public.order_deliveries%rowtype;
begin
  if not exists (select from public.workspace_members m where m.workspace_id = o.workspace_id
    and m.user_id = auth.uid() and m.role in ('admin', 'supervisor')) then
    raise exception 'Supervisor required' using errcode = '42501';
  end if;
  select * into d from public.order_deliveries where order_id = o.id;
  if not found or d.cash_collected_xof = 0 then raise exception 'No cash pending'; end if;
  if d.cash_handed_over_at is not null then return; end if;
  insert into public.order_receipts(id, order_id, recorded_by, amount_xof, method, reference)
    values (gen_random_uuid(), o.id, auth.uid(), d.cash_collected_xof, 'cash', 'Remise livreur');
  update public.order_deliveries set cash_handed_over_at = now(), cash_handed_over_by = auth.uid() where order_id = o.id;
end;
$$;

create or replace function public.record_order_receipt(receipt_id uuid, target_order uuid, amount integer,
  payment_method text, payment_reference text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  cash_pending integer := coalesce((select d.cash_collected_xof from public.order_deliveries d
    where d.order_id = o.id and d.cash_handed_over_at is null), 0);
begin
  if exists (select from public.order_receipts r where r.id = receipt_id and r.order_id = o.id
    and r.amount_xof = amount and r.method = payment_method and r.reference = btrim(payment_reference)) then return; end if;
  if o.stage = 'draft' or amount is null or amount < 1 or payment_method not in ('cash', 'external_transfer') or
    amount + cash_pending + noormarket_private.received(o.id) > o.total_xof or
    exists (select from public.wave_checkouts c where c.order_id = o.id and
      c.settled_at is null) then
    raise exception 'Invalid receipt or pending checkout' using errcode = '22023';
  end if;
  insert into public.order_receipts(id, order_id, recorded_by, amount_xof, method, reference)
    values (receipt_id, o.id, auth.uid(), amount, payment_method, btrim(payment_reference));
end;
$$;

revoke all on function public.assign_order(uuid, boolean), public.issue_order_link(uuid),
  public.confirm_order_delivery(uuid, text, integer), public.confirm_cash_handover(uuid),
  public.resolve_order_request(uuid, uuid, boolean), public.read_order_link(text),
  public.request_order_help(text, text, text) from public, anon, authenticated;
grant execute on function public.assign_order(uuid, boolean), public.issue_order_link(uuid),
  public.confirm_order_delivery(uuid, text, integer), public.confirm_cash_handover(uuid),
  public.resolve_order_request(uuid, uuid, boolean) to authenticated;
grant execute on function public.read_order_link(text), public.request_order_help(text, text, text) to anon, authenticated;

commit;
