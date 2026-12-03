begin;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  customer text not null check (char_length(btrim(customer)) between 1 and 100),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  items text not null check (char_length(btrim(items)) between 1 and 1000),
  address text not null default '' check (char_length(address) <= 500),
  total_xof integer not null check (total_xof between 1 and 25000000),
  stage text not null default 'draft' check (stage in ('draft', 'confirmed', 'ready', 'delivered')),
  created_at timestamptz not null default now()
);

create table public.order_receipts (
  id uuid primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  recorded_by uuid references auth.users(id) on delete set null,
  amount_xof integer not null check (amount_xof > 0),
  method text not null check (method in ('cash', 'external_transfer')),
  reference text not null check (char_length(reference) between 1 and 120),
  created_at timestamptz not null default now()
);

create index orders_by_workspace on public.orders(workspace_id, created_at desc);
create index order_receipts_by_order on public.order_receipts(order_id);
alter table public.orders enable row level security;
alter table public.order_receipts enable row level security;
revoke all on public.orders, public.order_receipts from public, anon, authenticated;
grant select on public.orders, public.order_receipts to authenticated;
grant insert (id, workspace_id, customer, phone, items, address, total_xof) on public.orders to authenticated;
alter table public.orders alter column created_by set default auth.uid();

create policy read_workspace_orders on public.orders for select to authenticated using (
  exists (select from public.workspace_members m where m.workspace_id = orders.workspace_id and m.user_id = (select auth.uid()))
);
create policy insert_workspace_orders on public.orders for insert to authenticated with check (
  created_by = (select auth.uid()) and stage = 'draft' and
  exists (select from public.workspace_members m where m.workspace_id = orders.workspace_id and m.user_id = (select auth.uid()))
);
create policy read_workspace_receipts on public.order_receipts for select to authenticated using (
  exists (select from public.orders o where o.id = order_receipts.order_id)
);

create function public.advance_order(target_order uuid, expected_stage text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  order_row public.orders%rowtype;
begin
  select o.* into order_row from public.orders o
    where o.id = target_order and exists (
      select from public.workspace_members m where m.workspace_id = o.workspace_id and m.user_id = auth.uid()
    ) for update;
  if not found then raise exception 'Order unavailable' using errcode = '42501'; end if;
  if order_row.stage is distinct from expected_stage or order_row.stage = 'delivered' then
    raise exception 'Order stage changed' using errcode = '22023';
  end if;
  if order_row.stage = 'confirmed' and pg_catalog.btrim(order_row.address) = '' then
    raise exception 'Delivery address required' using errcode = '22023';
  end if;
  update public.orders set stage = case order_row.stage
    when 'draft' then 'confirmed' when 'confirmed' then 'ready' else 'delivered' end
    where id = target_order;
end;
$$;

create function public.set_order_address(target_order uuid, new_address text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.orders o set address = pg_catalog.btrim(new_address)
    where o.id = target_order and o.stage in ('draft', 'confirmed') and exists (
      select from public.workspace_members m where m.workspace_id = o.workspace_id and m.user_id = auth.uid()
    );
  if not found then raise exception 'Order unavailable' using errcode = '42501'; end if;
end;
$$;

create function public.record_order_receipt(
  receipt_id uuid, target_order uuid, amount integer, payment_method text, payment_reference text
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  order_row public.orders%rowtype;
  amount_received bigint;
begin
  select o.* into order_row from public.orders o
    where o.id = target_order and exists (
      select from public.workspace_members m where m.workspace_id = o.workspace_id and m.user_id = auth.uid()
    ) for update;
  if not found then raise exception 'Order unavailable' using errcode = '42501'; end if;
  if exists (select from public.order_receipts r where r.id = receipt_id and r.order_id = target_order
    and r.amount_xof = amount and r.method = payment_method and r.reference = pg_catalog.btrim(payment_reference)) then return; end if;
  select coalesce(sum(r.amount_xof), 0) into amount_received from public.order_receipts r where r.order_id = target_order;
  if order_row.stage = 'draft' or amount is null or amount < 1 or amount_received + amount > order_row.total_xof then
    raise exception 'Invalid receipt amount or order stage' using errcode = '22023';
  end if;
  insert into public.order_receipts (id, order_id, recorded_by, amount_xof, method, reference)
    values (receipt_id, target_order, auth.uid(), amount, payment_method, pg_catalog.btrim(payment_reference));
end;
$$;

revoke all on function public.advance_order(uuid, text), public.set_order_address(uuid, text),
  public.record_order_receipt(uuid, uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.advance_order(uuid, text), public.set_order_address(uuid, text),
  public.record_order_receipt(uuid, uuid, integer, text, text) to authenticated;

commit;
