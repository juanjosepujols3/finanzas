create table if not exists accounts (
  id bigserial primary key,
  name text not null,
  type text not null check (type in ('cash', 'bank', 'card', 'other')),
  initial_balance numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id bigserial primary key,
  name text not null,
  parent_id bigint references categories(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id bigserial primary key,
  date date not null,
  type text not null check (type in ('income', 'expense', 'transfer')),
  amount numeric(14,2) not null check (amount > 0),
  category_id bigint references categories(id) on delete set null,
  account_id bigint not null references accounts(id) on delete restrict,
  to_account_id bigint references accounts(id) on delete restrict,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists budgets (
  id bigserial primary key,
  month date not null,
  category_id bigint not null references categories(id) on delete restrict,
  limit_amount numeric(14,2) not null check (limit_amount > 0),
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id bigserial primary key,
  name text not null,
  target_amount numeric(14,2) not null check (target_amount > 0),
  current_amount numeric(14,2) not null default 0,
  target_date date,
  monthly_contribution numeric(14,2),
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_date on transactions (date);
create index if not exists idx_transactions_account on transactions (account_id);
create index if not exists idx_transactions_category on transactions (category_id);
