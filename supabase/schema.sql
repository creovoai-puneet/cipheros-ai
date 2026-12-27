-- DarkPlus AI — Conflict-Free Supabase Schema
-- Safe to run inside your existing free Supabase project (does NOT touch LinkPitch's tables: reviews / payments).
-- Enforces server-side Owner Unlimited access & 7-day / 5-per-day limited trial.

create table if not exists public.darkplus_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'trial' check (role in ('owner', 'pro', 'trial')),
  trial_started_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  daily_used integer not null default 0,
  usage_date date not null default current_date,
  subscription_id text,
  subscription_status text not null default 'none',
  plan_cycle text not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically grant OWNER unlimited role to verified owner emails only
create or replace function public.handle_new_darkplus_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.darkplus_profiles (id, email, role)
  values (
    new.id,
    lower(new.email),
    case
      when lower(new.email) in ('ghaintyaar5@gmail.com', 'takkar.puneet123@gmail.com') then 'owner'
      else 'trial'
    end
  )
  on conflict (id) do update
    set email = excluded.email,
        role = case
          when lower(excluded.email) in ('ghaintyaar5@gmail.com', 'takkar.puneet123@gmail.com') then 'owner'
          else public.darkplus_profiles.role
        end,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_darkplus on auth.users;
create trigger on_auth_user_created_darkplus
  after insert on auth.users
  for each row execute function public.handle_new_darkplus_user();

-- Backfill any already-registered auth.users (safe & idempotent)
insert into public.darkplus_profiles (id, email, role)
select
  u.id,
  lower(u.email),
  case
    when lower(u.email) in ('ghaintyaar5@gmail.com', 'takkar.puneet123@gmail.com') then 'owner'
    else 'trial'
  end
from auth.users u
where u.email is not null
on conflict (id) do nothing;

alter table public.darkplus_profiles enable row level security;

-- Users can ONLY read their own profile; they CANNOT self-upgrade role or extend trial!
drop policy if exists "DarkPlus read own profile" on public.darkplus_profiles;
create policy "DarkPlus read own profile"
  on public.darkplus_profiles for select
  using (auth.uid() = id);

-- RPC for server-side quota enforcement (called by app & backend before AI generation)
create or replace function public.darkplus_consume_quota()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p public.darkplus_profiles;
  daily_limit constant int := 5;
  u_email text;
begin
  if auth.uid() is null then
    return jsonb_build_object('allowed', false, 'reason', 'not_authenticated');
  end if;

  select * into p from public.darkplus_profiles where id = auth.uid() for update;

  -- Lazy-create profile if user existed before trigger ran
  if not found then
    select lower(email) into u_email from auth.users where id = auth.uid();
    if u_email is null then
      return jsonb_build_object('allowed', false, 'reason', 'not_authenticated');
    end if;
    insert into public.darkplus_profiles (id, email, role)
    values (
      auth.uid(),
      u_email,
      case when u_email in ('ghaintyaar5@gmail.com', 'takkar.puneet123@gmail.com') then 'owner' else 'trial' end
    )
    on conflict (id) do nothing;
    select * into p from public.darkplus_profiles where id = auth.uid() for update;
  end if;

  if p.usage_date < current_date then
    update public.darkplus_profiles
      set daily_used = 0, usage_date = current_date, updated_at = now()
      where id = p.id;
    p.daily_used := 0;
  end if;

  if p.role in ('owner', 'pro') then
    update public.darkplus_profiles
      set daily_used = daily_used + 1, updated_at = now()
      where id = p.id;
    return jsonb_build_object(
      'allowed', true,
      'role', p.role,
      'daily_used', p.daily_used + 1,
      'remaining', null
    );
  end if;

  if now() > p.trial_ends_at then
    return jsonb_build_object(
      'allowed', false,
      'role', 'trial',
      'reason', 'trial_expired',
      'trial_ends_at', p.trial_ends_at
    );
  end if;

  if p.daily_used >= daily_limit then
    return jsonb_build_object(
      'allowed', false,
      'role', 'trial',
      'reason', 'daily_limit_reached',
      'daily_used', p.daily_used,
      'limit', daily_limit,
      'remaining', 0
    );
  end if;

  update public.darkplus_profiles
    set daily_used = daily_used + 1, updated_at = now()
    where id = p.id;

  return jsonb_build_object(
    'allowed', true,
    'role', 'trial',
    'daily_used', p.daily_used + 1,
    'limit', daily_limit,
    'remaining', daily_limit - (p.daily_used + 1),
    'trial_ends_at', p.trial_ends_at
  );
end;
$$;

revoke all on function public.darkplus_consume_quota() from public;
grant execute on function public.darkplus_consume_quota() to authenticated;

-- Audit log for advance payments & verified Razorpay webhook activations (service role writes only)
create table if not exists public.darkplus_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.darkplus_profiles(id) on delete set null,
  email text,
  provider text not null,
  reference_id text not null unique,
  subscription_id text,
  event_type text,
  amount numeric not null default 0,
  currency text not null default 'INR',
  status text not null,
  no_refund_accepted boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.darkplus_payments enable row level security;

drop policy if exists "DarkPlus read own payments" on public.darkplus_payments;
create policy "DarkPlus read own payments"
  on public.darkplus_payments for select
  using (auth.uid() = user_id);
