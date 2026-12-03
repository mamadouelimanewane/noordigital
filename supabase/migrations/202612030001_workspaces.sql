begin;

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'supervisor', 'agent')),
  primary key (workspace_id, user_id)
);

create index workspace_members_user_id on public.workspace_members(user_id);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
revoke all on public.workspaces, public.workspace_members from public, anon, authenticated;
grant select on public.workspaces, public.workspace_members to authenticated;

create policy read_own_membership on public.workspace_members
  for select to authenticated using (user_id = (select auth.uid()));

create policy read_member_workspaces on public.workspaces
  for select to authenticated using (
    exists (select 1 from public.workspace_members as member
      where member.workspace_id = workspaces.id and member.user_id = (select auth.uid()))
  );

create function public.create_workspace(workspace_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_workspace_id uuid;
  normalized_name text := pg_catalog.btrim(workspace_name);
begin
  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if normalized_name is null or pg_catalog.char_length(normalized_name) not between 2 and 80 then
    raise exception 'Invalid workspace name' using errcode = '22023';
  end if;

  insert into public.workspaces (name) values (normalized_name)
    returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
    values (new_workspace_id, current_user_id, 'admin');

  return new_workspace_id;
end;
$$;

revoke all on function public.create_workspace(text) from public, anon, authenticated;
grant execute on function public.create_workspace(text) to authenticated;

commit;
