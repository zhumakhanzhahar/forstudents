-- =============================================
-- ForStudents — Database Schema
-- Выполните в Supabase SQL Editor
-- =============================================

-- Профили пользователей (расширяет auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  plan text not null default 'free', -- free | basic | student | pro
  articles_used_this_month integer not null default 0,
  articles_reset_at timestamptz not null default date_trunc('month', now()) + interval '1 month',
  stripe_customer_id text,
  stripe_subscription_id text,
  plan_expires_at timestamptz,
  locale text not null default 'ru',
  used_promos text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Статьи
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  topic text not null,
  type text not null, -- overview | research | comparative | critical
  abstract text,
  keywords text[] default '{}',
  content jsonb not null default '[]', -- [{heading, content}]
  conclusion text,
  refs text[] default '{}',
  word_count integer default 0,
  is_public boolean default true,
  created_at timestamptz not null default now()
);

-- =============================================
-- ЛИМИТЫ ПО ПЛАНАМ
-- free:    1 статья / мес
-- basic:   30 статей / мес
-- student: 30 статей / мес
-- pro:     безлимит
-- =============================================

-- Функция: авто-создание профиля при регистрации
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =============================================
-- RLS (Row Level Security)
-- =============================================

alter table public.profiles enable row level security;
alter table public.articles enable row level security;

-- Приватные поля профиля могут менять только серверные роли через service_role.
create or replace function protect_profile_billing_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if new.plan is distinct from old.plan
      or new.plan_expires_at is distinct from old.plan_expires_at
      or new.stripe_customer_id is distinct from old.stripe_customer_id
      or new.stripe_subscription_id is distinct from old.stripe_subscription_id
      or new.used_promos is distinct from old.used_promos
      or new.articles_used_this_month is distinct from old.articles_used_this_month
      or new.articles_reset_at is distinct from old.articles_reset_at
    then
      raise exception 'Billing, usage, and account fields are server-managed';
    end if;
  end if;
  return new;
end;
$$;

create trigger protect_profile_billing_fields_trigger
  before update on public.profiles
  for each row execute function protect_profile_billing_fields();

-- Atomically consume quota; this RPC is callable only with the server role.
create or replace function public.consume_article_quota(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_row public.profiles%rowtype;
  effective_plan text;
  used_count integer;
  reset_at timestamptz;
  plan_limit integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Only the server can consume article quota';
  end if;

  select * into profile_row
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    return null;
  end if;

  effective_plan := profile_row.plan;
  if effective_plan <> 'free'
    and profile_row.plan_expires_at is not null
    and profile_row.plan_expires_at <= now()
  then
    effective_plan := 'free';
  end if;

  used_count := profile_row.articles_used_this_month;
  reset_at := profile_row.articles_reset_at;
  if reset_at <= now() then
    used_count := 0;
    reset_at := date_trunc('month', now()) + interval '1 month';
  end if;

  plan_limit := case effective_plan
    when 'basic' then 30
    when 'student' then 30
    when 'pro' then -1
    else 1
  end;

  if plan_limit <> -1 and used_count >= plan_limit then
    return -1;
  end if;

  used_count := used_count + 1;
  update public.profiles
  set articles_used_this_month = used_count,
      articles_reset_at = reset_at,
      updated_at = now()
  where id = p_user_id;

  return used_count;
end;
$$;

revoke all on function public.consume_article_quota(uuid) from public, anon, authenticated;
grant execute on function public.consume_article_quota(uuid) to service_role;

-- Профили: только свой
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Статьи: свои + публичные
create policy "Users can view public articles"
  on public.articles for select
  using (is_public = true or auth.uid() = user_id);

create policy "Users can update own articles"
  on public.articles for update using (auth.uid() = user_id);

create policy "Users can delete own articles"
  on public.articles for delete using (auth.uid() = user_id);

-- =============================================
-- ОДНОРАЗОВОЕ ИСПОЛЬЗОВАНИЕ ПРОМОКОДОВ
-- =============================================
create table public.promo_redemptions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text not null,
  redeemed_at timestamptz not null default now(),
  primary key (user_id, code)
);

alter table public.promo_redemptions enable row level security;

create policy "Users can view own promo redemptions"
  on public.promo_redemptions for select using (auth.uid() = user_id);

-- =============================================
-- ИНДЕКСЫ
-- =============================================

create index articles_user_id_idx on public.articles(user_id);
create index articles_created_at_idx on public.articles(created_at desc);
create index articles_type_idx on public.articles(type);
create index articles_public_idx on public.articles(is_public) where is_public = true;
