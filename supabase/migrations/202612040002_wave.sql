begin;

grant select, update, delete on public.wave_checkouts to service_role;
grant select (order_id, expires_at, settled_at) on public.wave_checkouts to authenticated;
create policy read_wave_status on public.wave_checkouts for select to authenticated using (
  exists (select from public.orders o where o.id = order_id)
);

create function public.reserve_wave_checkout(target_order uuid, actor uuid, pilot_workspace uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  o public.orders%rowtype;
  checkout public.wave_checkouts%rowtype;
  remaining bigint;
begin
  select * into o from public.orders where id = target_order and workspace_id = pilot_workspace and exists (
    select from public.workspace_members m where m.workspace_id = pilot_workspace and m.user_id = actor
  ) for update;
  if not found then raise exception 'Order unavailable' using errcode = '42501'; end if;
  select * into checkout from public.wave_checkouts where order_id = o.id;
  if found then return to_jsonb(checkout) || jsonb_build_object('new', false); end if;
  remaining := o.total_xof - noormarket_private.received(o.id);
  if o.stage = 'draft' or remaining <= 0 or exists (select from public.order_deliveries d
    where d.order_id = o.id and d.cash_collected_xof > 0 and d.cash_handed_over_at is null) then
    raise exception 'Order cannot be paid online' using errcode = '22023';
  end if;
  insert into public.wave_checkouts(order_id, amount_xof) values (o.id, remaining) returning * into checkout;
  return to_jsonb(checkout) || jsonb_build_object('new', true);
end;
$$;

create function public.settle_wave_checkout(checkout_reference uuid, provider_session text,
  provider_transaction text, provider_amount integer, provider_paid_at timestamptz default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  c public.wave_checkouts%rowtype;
  o public.orders%rowtype;
begin
  select * into c from public.wave_checkouts where request_id = checkout_reference;
  if not found then return false; end if;
  select * into o from public.orders where id = c.order_id for update;
  select * into c from public.wave_checkouts where order_id = o.id and request_id = checkout_reference;
  if not found then return false; end if;
  if provider_session is null or (c.session_id is not null and c.session_id <> provider_session) or
    provider_amount is distinct from c.amount_xof or nullif(btrim(provider_transaction), '') is null then
    raise exception 'Wave confirmation mismatch' using errcode = '22023';
  end if;
  if c.settled_at is not null then
    if not exists (select from public.order_receipts r where r.order_id = o.id and r.method = 'wave'
      and r.reference = provider_transaction) then raise exception 'Conflicting Wave transaction'; end if;
    return true;
  end if;
  if c.amount_xof <> o.total_xof - noormarket_private.received(o.id) then
    raise exception 'Wave amount does not match outstanding balance';
  end if;
  if provider_paid_at > now() + interval '5 minutes' then raise exception 'Invalid Wave timestamp'; end if;
  insert into public.order_receipts(id, order_id, amount_xof, method, reference, created_at)
    values (gen_random_uuid(), o.id, c.amount_xof, 'wave', provider_transaction, coalesce(provider_paid_at, now()));
  update public.wave_checkouts set settled_at = now(), session_id = provider_session where order_id = o.id;
  return true;
end;
$$;

revoke all on function public.reserve_wave_checkout(uuid, uuid, uuid),
  public.settle_wave_checkout(uuid, text, text, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.reserve_wave_checkout(uuid, uuid, uuid),
  public.settle_wave_checkout(uuid, text, text, integer, timestamptz) to service_role;

commit;
