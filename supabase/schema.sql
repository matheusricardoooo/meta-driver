-- ============================================================================
-- MetaDriver — Esquema Completo do Banco de Dados (PostgreSQL / Supabase)
-- ============================================================================
-- Instruções:
-- 1. Acesse o painel do seu projeto no Supabase (https://supabase.com/dashboard)
-- 2. Vá em "SQL Editor" -> "New query"
-- 3. Cole todo o conteúdo deste arquivo e clique em "Run"
-- ============================================================================

-- Extensão para geração de UUIDs (já habilitada por padrão no Supabase)
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. FUNÇÃO AUXILIAR PARA ATUALIZAR updated_at AUTOMATICAMENTE
-- ============================================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================================
-- 2. TABELA: profiles (Perfil estendido do motorista vinculado ao Supabase Auth)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  username text unique,
  email text not null,
  vehicle_name text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is 'Perfil financeiro e dados cadastrais de cada motorista.';

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Trigger automático para criar perfil quando um usuário se cadastra no Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username, email, vehicle_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    nullif(trim(coalesce(new.raw_user_meta_data->>'username', '')), ''),
    new.email,
    nullif(trim(coalesce(new.raw_user_meta_data->>'vehicle_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ============================================================================
-- 3. TABELA: work_days (Dias trabalhados e faturamento apurado)
-- ============================================================================
create table if not exists public.work_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_date date not null,
  gross_earnings numeric(12, 2) not null check (gross_earnings >= 0),
  hours_worked numeric(5, 2) not null default 0 check (hours_worked >= 0 and hours_worked <= 24),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint unique_user_work_date unique (user_id, work_date)
);

comment on table public.work_days is 'Registro diário de corridas, faturamento bruto e horas trabalhadas.';

create index if not exists idx_work_days_user_date
  on public.work_days (user_id, work_date desc);

create trigger set_work_days_updated_at
  before update on public.work_days
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 4. TABELA: expenses (Despesas do dia com categoria e vínculo opcional)
-- ============================================================================
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_day_id uuid references public.work_days(id) on delete set null,
  description text not null,
  category text not null check (
    category in (
      'combustivel',
      'alimentacao',
      'manutencao',
      'lavagem',
      'pedagio',
      'estacionamento',
      'outros'
    )
  ),
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.expenses is 'Despesas operacionais diárias do motorista.';

create index if not exists idx_expenses_user_date
  on public.expenses (user_id, expense_date desc);

create index if not exists idx_expenses_user_category
  on public.expenses (user_id, category);

create index if not exists idx_expenses_work_day_id
  on public.expenses (work_day_id);

create trigger set_expenses_updated_at
  before update on public.expenses
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 5. TABELA: goals (Metas financeiras personalizadas do motorista)
-- ============================================================================
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  daily_target numeric(12, 2) not null check (daily_target > 0),
  daily_fuel_estimate numeric(12, 2) not null default 0 check (daily_fuel_estimate >= 0),
  work_days_per_week integer not null check (work_days_per_week between 1 and 7),
  work_hours_per_day numeric(4, 2) not null check (work_hours_per_day > 0 and work_hours_per_day <= 24),
  period_type text not null default 'weekly' check (period_type in ('weekly', 'monthly', 'custom')),
  start_date date not null,
  end_date date not null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint chk_goals_dates check (end_date >= start_date)
);

comment on table public.goals is 'Metas financeiras com planejamento de faturamento, combustível, dias e horas.';

create index if not exists idx_goals_user_active
  on public.goals (user_id, is_active, start_date desc);

create trigger set_goals_updated_at
  before update on public.goals
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 6. TABELA: commitments (Compromissos financeiros, contas mensais e faturas)
-- ============================================================================
create table if not exists public.commitments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text not null,
  category text not null default 'outros' check (
    category in (
      'veiculo',
      'seguro',
      'impostos',
      'cartao',
      'moradia',
      'telefonia',
      'manutencao',
      'outros'
    )
  ),
  amount numeric(12, 2) not null check (amount > 0),
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  recurrence text not null default 'monthly' check (recurrence in ('once', 'weekly', 'monthly', 'yearly')),
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.commitments is 'Contas mensais, faturas, parcelas e compromissos recorrentes do motorista.';

create index if not exists idx_commitments_user_due_date
  on public.commitments (user_id, due_date asc);

create index if not exists idx_commitments_user_status
  on public.commitments (user_id, status);

create trigger set_commitments_updated_at
  before update on public.commitments
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 7. SEGURANÇA: ROW LEVEL SECURITY (RLS) — ISOLAMENTO TOTAL POR USUÁRIO
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.work_days enable row level security;
alter table public.expenses enable row level security;
alter table public.goals enable row level security;
alter table public.commitments enable row level security;

-- Políticas: profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Políticas: work_days
drop policy if exists "work_days_select_own" on public.work_days;
create policy "work_days_select_own" on public.work_days
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "work_days_insert_own" on public.work_days;
create policy "work_days_insert_own" on public.work_days
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "work_days_update_own" on public.work_days;
create policy "work_days_update_own" on public.work_days
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "work_days_delete_own" on public.work_days;
create policy "work_days_delete_own" on public.work_days
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Políticas: expenses
drop policy if exists "expenses_select_own" on public.expenses;
create policy "expenses_select_own" on public.expenses
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "expenses_insert_own" on public.expenses;
create policy "expenses_insert_own" on public.expenses
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "expenses_update_own" on public.expenses;
create policy "expenses_update_own" on public.expenses
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "expenses_delete_own" on public.expenses;
create policy "expenses_delete_own" on public.expenses
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Políticas: goals
drop policy if exists "goals_select_own" on public.goals;
create policy "goals_select_own" on public.goals
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "goals_insert_own" on public.goals;
create policy "goals_insert_own" on public.goals
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "goals_update_own" on public.goals;
create policy "goals_update_own" on public.goals
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "goals_delete_own" on public.goals;
create policy "goals_delete_own" on public.goals
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Políticas: commitments
drop policy if exists "commitments_select_own" on public.commitments;
create policy "commitments_select_own" on public.commitments
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "commitments_insert_own" on public.commitments;
create policy "commitments_insert_own" on public.commitments
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "commitments_update_own" on public.commitments;
create policy "commitments_update_own" on public.commitments
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "commitments_delete_own" on public.commitments;
create policy "commitments_delete_own" on public.commitments
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ============================================================================
-- 8. VIEW OPCIONAL: resumo diário (faturamento, despesas e lucro líquido)
-- ============================================================================
create or replace view public.daily_financial_summary
with (security_invoker = true) as
select
  wd.id as work_day_id,
  wd.user_id,
  wd.work_date,
  wd.gross_earnings,
  wd.hours_worked,
  wd.notes,
  coalesce(exp.total_expenses, 0)::numeric(12, 2) as total_expenses,
  (wd.gross_earnings - coalesce(exp.total_expenses, 0))::numeric(12, 2) as net_profit
from public.work_days wd
left join (
  select
    user_id,
    expense_date,
    sum(amount) as total_expenses
  from public.expenses
  group by user_id, expense_date
) exp
  on exp.user_id = wd.user_id
  and exp.expense_date = wd.work_date;

-- ============================================================================
-- 9. PERMISSÕES DA DATA API PARA USUÁRIOS AUTENTICADOS (com RLS ativo)
-- ============================================================================
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.work_days to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, update, delete on public.commitments to authenticated;
grant select on public.daily_financial_summary to authenticated;
