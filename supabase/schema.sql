-- TontinePro — schéma Supabase
-- Exécuter dans Supabase → SQL Editor

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  avatar text,
  two_factor_enabled boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.tontines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null check (icon in ('users','building','heart','home','landmark')),
  amount numeric not null,
  frequency text not null check (frequency in ('weekly','monthly')),
  status text not null default 'active' check (status in ('active','closed','pending')),
  color text default '#1a5c3a',
  description text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz default now()
);

create table if not exists public.tontine_members (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  user_id uuid references public.profiles(id),
  name text not null,
  phone text,
  avatar text,
  role text not null check (role in ('admin','member')),
  status text not null default 'ok' check (status in ('ok','late','pending')),
  penalty numeric default 0,
  joined_at date default current_date
);

create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  member_id uuid not null references public.tontine_members(id) on delete cascade,
  due_date date not null,
  status text not null check (status in ('done','current','upcoming')),
  amount numeric not null,
  label text
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  member_id uuid not null references public.tontine_members(id) on delete cascade,
  type text not null check (type in ('cotisation','cagnotte','penalite')),
  amount numeric not null,
  date date default current_date,
  note text
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null check (type in ('reminder','late','gain','info')),
  read boolean default false,
  created_at timestamptz default now()
);

create or replace function public.is_tontine_member(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tontine_members
    where tontine_id = tid and user_id = auth.uid()
  );
$$;

create or replace function public.is_tontine_admin(tid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tontine_members
    where tontine_id = tid and user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Utilisateur'),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'avatar', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.tontines enable row level security;
alter table public.tontine_members enable row level security;
alter table public.tours enable row level security;
alter table public.transactions enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create policy "tontines_select_member" on public.tontines for select using (public.is_tontine_member(id));
create policy "tontines_insert_auth" on public.tontines for insert with check (auth.uid() = created_by);
create policy "tontines_update_admin" on public.tontines for update using (public.is_tontine_admin(id));

create policy "members_select" on public.tontine_members for select using (public.is_tontine_member(tontine_id));
create policy "members_insert_admin" on public.tontine_members for insert with check (public.is_tontine_admin(tontine_id));
create policy "members_delete_admin" on public.tontine_members for delete using (public.is_tontine_admin(tontine_id));

create policy "tours_select" on public.tours for select using (public.is_tontine_member(tontine_id));
create policy "tours_insert_admin" on public.tours for insert with check (public.is_tontine_admin(tontine_id));
create policy "tours_update_admin" on public.tours for update using (public.is_tontine_admin(tontine_id));

create policy "transactions_select" on public.transactions for select using (public.is_tontine_member(tontine_id));
create policy "transactions_insert_member" on public.transactions for insert with check (public.is_tontine_member(tontine_id));

create policy "notifications_own" on public.notifications for all using (auth.uid() = user_id);
