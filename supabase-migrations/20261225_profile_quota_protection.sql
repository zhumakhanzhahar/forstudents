-- Run once in the Supabase SQL Editor for databases created before this patch.
-- Protect profile usage counters and make quota consumption atomic/server-only.

drop trigger if exists check_reset_articles on public.profiles;
drop function if exists public.reset_monthly_articles();
drop policy if exists "Users can create own articles" on public.articles;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'articles' and column_name = 'references'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'articles' and column_name = 'refs'
  ) then
    alter table public.articles rename column "references" to refs;
  end if;
end;
$$;

create or replace function public.protect_profile_billing_fields()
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

drop trigger if exists protect_profile_billing_fields_trigger on public.profiles;
create trigger protect_profile_billing_fields_trigger
  before update on public.profiles
  for each row execute function public.protect_profile_billing_fields();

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
    return -used_count;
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
