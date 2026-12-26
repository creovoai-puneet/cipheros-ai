-- CipherOS AI — Supabase Schema with Server-Enforced Owner Unlimited & 7-Day Limited Trial
-- Run inside Supabase SQL Editor (Free Tier, no credit card required).

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'trial' check (role in ('owner', 'pro', 'trial')),
  trial_started_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  daily_used integer not null default 0,
  usage_date date not null default current_date,
  subscription_id text,
  subscription_status text default 'none',
  plan_cycle text default 'none',
  created_at timestamptz not null default now()
);

-- Automatically grant OWNER unlimited role to verified owner emails only
create or replace function public.handle_new_cipheros_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    lower(new.email),
    case
      when lower(new.email) in ('ghaintyaar5@gmail.com', 'takkar.puneet123@gmail.com') then 'owner'
      else 'trial'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_cipheros on auth.users;
create trigger on_auth_user_created_cipheros
  after insert on auth.users
  for each row execute function public.handle_new_cipheros_user();

alter table public.profiles enable row level security;

-- Users can ONLY read their own profile; cannot self-upgrade role or extend trial!
create policy "Read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- RPC for server-side quota enforcement (call before running paid AI backend)
create or replace function public.consume_ai_quota()
returns jsonb language plpgsql security definer as $$
declare
  p public.profiles;
  daily_limit constant int := 5;
begin
  select * into p from public.profiles where id = auth.uid() for update;
  if not found then
    return jsonb_build_object('allowed', false, 'reason', 'not_authenticated');
  end if;

  if p.usage_date < current_date then
    update public.profiles set daily_used = 0, usage_date = current_date where id = p.id;
    p.daily_used := 0;
  end if;

  if p.role in ('owner', 'pro') then
    update public.profiles set daily_used = daily_used + 1 where id = p.id;
    return jsonb_build_object('allowed', true, 'role', p.role);
  end if;

  if now() > p.trial_ends_at then
    return jsonb_build_object('allowed', false, 'reason', 'trial_expired');
  end if;

  if p.daily_used >= daily_limit then
    return jsonb_build_object('allowed', false, 'reason', 'daily_limit_reached');
  end if;

  update public.profiles set daily_used = daily_used + 1 where id = p.id;
  return jsonb_build_object('allowed', true, 'role', 'trial', 'remaining', daily_limit - (p.daily_used + 1));
end;
$$;

-- Audit log for advance payments & Razorpay webhook activations (service role writes only)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  provider text not null,
  reference_id text not null unique,
  amount numeric not null,
  currency text not null default 'INR',
  status text not null,
  no_refund_accepted boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;
create policy "Read own payments"
  on public.payments for select
  using (auth.uid() = user_id);
