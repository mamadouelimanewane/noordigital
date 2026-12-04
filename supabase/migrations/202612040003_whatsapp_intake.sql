begin;

create table public.catalog_variants (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  price_xof integer not null check (price_xof between 1 and 25000000),
  available boolean not null default true,
  unique (workspace_id, name)
);

create table public.whatsapp_intake (
  id text primary key check (char_length(id) between 1 and 255),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  customer text not null check (char_length(customer) between 1 and 100),
  kind text not null check (kind in ('audio', 'text')),
  media_id text check (media_id ~ '^[0-9]{1,40}$'),
  body text check (char_length(body) <= 4000),
  suggestion jsonb,
  reviewed_order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  check ((kind = 'audio' and media_id is not null) or (kind = 'text' and body is not null))
);

create index whatsapp_intake_by_workspace on public.whatsapp_intake(workspace_id, created_at desc);
alter table public.catalog_variants enable row level security;
alter table public.whatsapp_intake enable row level security;
revoke all on public.catalog_variants, public.whatsapp_intake from public, anon, authenticated;
grant select on public.catalog_variants to authenticated;
grant insert (workspace_id, name, price_xof) on public.catalog_variants to authenticated;
grant update (available) on public.catalog_variants to authenticated;
grant select (id, workspace_id, phone, customer, kind, body, suggestion, reviewed_order_id, created_at)
  on public.whatsapp_intake to authenticated;
grant select, insert, update on public.whatsapp_intake to service_role;
grant select on public.catalog_variants, public.workspace_members to service_role;

create policy read_variants on public.catalog_variants for select to authenticated using (
  exists (select from public.workspace_members m where m.workspace_id = catalog_variants.workspace_id and m.user_id = (select auth.uid()))
);
create policy insert_variants on public.catalog_variants for insert to authenticated with check (
  exists (select from public.workspace_members m where m.workspace_id = catalog_variants.workspace_id
    and m.user_id = (select auth.uid()) and m.role in ('admin','supervisor'))
);
create policy update_variants on public.catalog_variants for update to authenticated using (
  exists (select from public.workspace_members m where m.workspace_id = catalog_variants.workspace_id
    and m.user_id = (select auth.uid()) and m.role in ('admin','supervisor'))
);
create policy read_intake on public.whatsapp_intake for select to authenticated using (
  exists (select from public.workspace_members m where m.workspace_id = whatsapp_intake.workspace_id and m.user_id = (select auth.uid()))
);

create function public.create_order_from_message(message_id text, draft_order_id uuid, reviewed_customer text,
  reviewed_items text, reviewed_address text, reviewed_total integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare source public.whatsapp_intake%rowtype;
begin
  select i.* into source from public.whatsapp_intake i where i.id = message_id and exists (
    select from public.workspace_members m where m.workspace_id = i.workspace_id and m.user_id = auth.uid()
  ) for update;
  if not found then raise exception 'Message unavailable' using errcode = '42501'; end if;
  if source.reviewed_order_id is not null then return source.reviewed_order_id; end if;
  insert into public.orders(id, workspace_id, created_by, customer, phone, items, address, total_xof)
    values (draft_order_id, source.workspace_id, auth.uid(), btrim(reviewed_customer), source.phone,
      btrim(reviewed_items), btrim(reviewed_address), reviewed_total);
  update public.whatsapp_intake set reviewed_order_id = draft_order_id where id = message_id;
  return draft_order_id;
end;
$$;

revoke all on function public.create_order_from_message(text, uuid, text, text, text, integer)
  from public, anon, authenticated;
grant execute on function public.create_order_from_message(text, uuid, text, text, text, integer) to authenticated;

commit;
