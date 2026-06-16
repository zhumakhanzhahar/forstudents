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
  plan text not null default 'free', -- free | student | pro
  articles_used_this_month integer not null default 0,
  articles_reset_at timestamptz not null default date_trunc('month', now()) + interval '1 month',
  stripe_customer_id text,
  stripe_subscription_id text,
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
  references text[] default '{}',
  word_count integer default 0,
  is_public boolean default true,
  created_at timestamptz not null default now()
);

-- =============================================
-- ЛИМИТЫ ПО ПЛАНАМ
-- free:    3 статьи / мес
-- student: 30 статей / мес
-- pro:     безлимит (-1)
-- =============================================

-- Функция: сбросить счётчик если наступил новый месяц
create or replace function reset_monthly_articles()
returns trigger as $$
begin
  if now() > old.articles_reset_at then
    new.articles_used_this_month := 0;
    new.articles_reset_at := date_trunc('month', now()) + interval '1 month';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger check_reset_articles
  before update on public.profiles
  for each row execute function reset_monthly_articles();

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

-- Профили: только свой
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Статьи: свои + публичные
create policy "Users can view public articles"
  on public.articles for select
  using (is_public = true or auth.uid() = user_id);

create policy "Users can create own articles"
  on public.articles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own articles"
  on public.articles for update using (auth.uid() = user_id);

create policy "Users can delete own articles"
  on public.articles for delete using (auth.uid() = user_id);

-- =============================================
-- ИНДЕКСЫ
-- =============================================

create index articles_user_id_idx on public.articles(user_id);
create index articles_created_at_idx on public.articles(created_at desc);
create index articles_type_idx on public.articles(type);
create index articles_public_idx on public.articles(is_public) where is_public = true;
