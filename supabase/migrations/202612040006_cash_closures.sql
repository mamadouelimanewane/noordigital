begin;

create index order_receipts_by_date on public.order_receipts(created_at);
create table public.cash_closures (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  cash_day date not null,
  closed_by uuid references auth.users(id) on delete set null,
  wave_xof bigint not null,
  cash_xof bigint not null,
  transfers_xof bigint not null,
  counted_cash_xof bigint not null check (counted_cash_xof >= 0),
  created_at timestamptz not null default now()
);
create index cash_closures_by_workspace_day on public.cash_closures(workspace_id, cash_day, created_at desc);
alter table public.cash_closures enable row level security;
revoke all on public.cash_closures from public, anon, authenticated;
grant select on public.cash_closures to authenticated;
create policy read_closures on public.cash_closures for select to authenticated using (
  exists (select from public.workspace_members m where m.workspace_id = cash_closures.workspace_id
    and m.user_id = (select auth.uid()) and m.role in ('admin','supervisor'))
);

create function public.read_cash_day(target_workspace uuid, target_day date)
returns jsonb language sql stable set search_path = '' as $$
  with receipts as (
    select r.id, r.amount_xof, r.method, r.reference, r.created_at, o.customer
    from public.order_receipts r join public.orders o on o.id = r.order_id
    where o.workspace_id = target_workspace
      and r.created_at >= (target_day::timestamp at time zone 'Africa/Dakar')
      and r.created_at < ((target_day + 1)::timestamp at time zone 'Africa/Dakar')
  )
  select jsonb_build_object(
    'wave', coalesce(sum(amount_xof) filter (where method = 'wave'), 0),
    'cash', coalesce(sum(amount_xof) filter (where method = 'cash'), 0),
    'transfers', coalesce(sum(amount_xof) filter (where method = 'external_transfer'), 0),
    'count', count(*),
    'pendingCash', (select coalesce(sum(d.cash_collected_xof), 0) from public.order_deliveries d join public.orders o on o.id = d.order_id
      where o.workspace_id = target_workspace and d.cash_handed_over_at is null),
    'receipts', (select coalesce(jsonb_agg(to_jsonb(recent) order by recent.created_at desc, recent.id), '[]'::jsonb)
      from (select * from receipts order by created_at desc, id limit 150) recent),
    'lastClosure', (select jsonb_build_object('counted', c.counted_cash_xof, 'cash', c.cash_xof,
      'wave', c.wave_xof, 'transfers', c.transfers_xof, 'at', c.created_at)
      from public.cash_closures c where c.workspace_id = target_workspace and c.cash_day = target_day
      order by c.created_at desc, c.id desc limit 1)
  ) from receipts
  having exists (select from public.workspace_members m where m.workspace_id = target_workspace
    and m.user_id = (select auth.uid()));
$$;

create function public.close_cash_day(target_workspace uuid, target_day date, counted_cash bigint,
  expected_cash bigint, expected_wave bigint, expected_transfers bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare snapshot jsonb;
begin
  if not exists (select from public.workspace_members m where m.workspace_id = target_workspace
    and m.user_id = auth.uid() and m.role in ('admin','supervisor')) then
    raise exception 'Supervisor required' using errcode = '42501';
  end if;
  if target_day > (now() at time zone 'Africa/Dakar')::date or counted_cash is null or counted_cash < 0 then
    raise exception 'Invalid cash count' using errcode = '22023';
  end if;
  perform 1 from public.workspaces where id = target_workspace for update;
  snapshot := public.read_cash_day(target_workspace, target_day);
  if (snapshot->>'cash')::bigint is distinct from expected_cash or
     (snapshot->>'wave')::bigint is distinct from expected_wave or
     (snapshot->>'transfers')::bigint is distinct from expected_transfers then
    raise exception 'Totals changed' using errcode = '22023';
  end if;
  if (snapshot->'lastClosure'->>'counted')::bigint = counted_cash and
     (snapshot->'lastClosure'->>'cash')::bigint = expected_cash and
     (snapshot->'lastClosure'->>'wave')::bigint = expected_wave and
     (snapshot->'lastClosure'->>'transfers')::bigint = expected_transfers then
    return;
  end if;
  insert into public.cash_closures(workspace_id, cash_day, closed_by, wave_xof, cash_xof, transfers_xof, counted_cash_xof)
    values(target_workspace, target_day, auth.uid(), expected_wave, expected_cash, expected_transfers, counted_cash);
end;
$$;

revoke all on function public.read_cash_day(uuid, date), public.close_cash_day(uuid, date, bigint, bigint, bigint, bigint)
  from public, anon, authenticated;
grant execute on function public.read_cash_day(uuid, date), public.close_cash_day(uuid, date, bigint, bigint, bigint, bigint)
  to authenticated;

commit;
