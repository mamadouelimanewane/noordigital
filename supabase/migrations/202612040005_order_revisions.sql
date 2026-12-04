begin;

create table public.order_revisions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  changed_by uuid references auth.users(id) on delete set null,
  before_items text not null,
  after_items text not null,
  before_total_xof integer not null,
  after_total_xof integer not null,
  created_at timestamptz not null default now()
);

create index order_revisions_order on public.order_revisions(order_id);
alter table public.order_revisions enable row level security;
revoke all on public.order_revisions from public, anon, authenticated;
grant select on public.order_revisions to authenticated;
create policy read_order_revisions on public.order_revisions for select to authenticated using (
  exists (select from public.orders o where o.id = order_id)
);

create function public.replace_order_items(target_order uuid, request_id uuid, replacement jsonb, expected_total integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders := noormarket_private.lock_member_order(target_order);
  line record;
  variant public.catalog_variants%rowtype;
  new_items text := '';
  new_total bigint := 0;
  used uuid[] := '{}';
begin
  if o.stage <> 'confirmed' or exists (select from public.wave_checkouts w
    where w.order_id = o.id and w.settled_at is null) or not exists (
    select from public.order_requests r where r.id = request_id and r.order_id = o.id
      and r.kind = 'change' and r.resolved_at is null
  ) then raise exception 'Order change unavailable' using errcode = '22023'; end if;
  if replacement is null or jsonb_typeof(replacement) <> 'array' or
    jsonb_array_length(replacement) not between 1 and 20 then raise exception 'Invalid replacement' using errcode = '22023'; end if;

  for line in select * from jsonb_to_recordset(replacement) as item(variant_id uuid, quantity integer) loop
    if line.quantity is null or line.quantity not between 1 and 100 or line.variant_id = any(used) then
      raise exception 'Invalid quantity or duplicate variant' using errcode = '22023';
    end if;
    select * into variant from public.catalog_variants where id = line.variant_id and workspace_id = o.workspace_id
      and available for share;
    if not found then raise exception 'Variant unavailable' using errcode = '22023'; end if;
    used := array_append(used, variant.id);
    new_total := new_total + variant.price_xof::bigint * line.quantity;
    new_items := concat_ws(chr(10), nullif(new_items, ''), concat(line.quantity, ' × ', variant.name));
  end loop;

  if new_total is distinct from expected_total or new_total > 25000000 or length(new_items) > 1000 or
     (noormarket_private.received(o.id) > 0 and o.total_xof <> new_total) then
    raise exception 'Revised total requires separate payment adjustment' using errcode = '22023';
  end if;

  insert into public.order_revisions(order_id, changed_by, before_items, after_items, before_total_xof, after_total_xof)
    values (o.id, auth.uid(), o.items, new_items, o.total_xof, new_total);
  update public.orders set items = new_items, total_xof = new_total where id = o.id;
  update public.order_requests set resolved_at = now(), resolved_by = auth.uid() where id = request_id;
end;
$$;

revoke all on function public.replace_order_items(uuid, uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.replace_order_items(uuid, uuid, jsonb, integer) to authenticated;

commit;
