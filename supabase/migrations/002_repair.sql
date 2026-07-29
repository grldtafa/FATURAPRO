-- Script de réparation — à exécuter si la migration 001 a échoué à mi-chemin
-- Toutes les opérations sont idempotentes (safe à relancer)

create extension if not exists "uuid-ossp";

-- ─── users_profile ────────────────────────────────────────────────────────────
create table if not exists public.users_profile (
  id            uuid references auth.users on delete cascade primary key,
  company_name  text not null default '',
  legal_form    text not null default 'auto-entrepreneur',
  siret         text,
  tva_number    text,
  address       text,
  city          text,
  zip_code      text,
  country       text not null default 'France',
  logo_url      text,
  email         text,
  phone         text,
  iban          text,
  bic           text,
  invoice_prefix text not null default 'FAC',
  invoice_counter int not null default 1,
  plan          text not null default 'free',
  created_at    timestamptz not null default now()
);
alter table public.users_profile enable row level security;

drop policy if exists "Users can view own profile" on public.users_profile;
create policy "Users can view own profile"
  on public.users_profile for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users_profile;
create policy "Users can update own profile"
  on public.users_profile for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.users_profile;
create policy "Users can insert own profile"
  on public.users_profile for insert with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users_profile (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── clients ──────────────────────────────────────────────────────────────────
create table if not exists public.clients (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.users_profile on delete cascade,
  type       text not null default 'company',
  name       text not null,
  email      text,
  phone      text,
  address    text,
  city       text,
  zip_code   text,
  country    text not null default 'France',
  siret      text,
  tva_number text,
  notes      text,
  created_at timestamptz not null default now()
);
alter table public.clients enable row level security;

drop policy if exists "Users can CRUD own clients" on public.clients;
create policy "Users can CRUD own clients"
  on public.clients for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── products ─────────────────────────────────────────────────────────────────
create table if not exists public.products (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.users_profile on delete cascade,
  name        text not null,
  description text,
  unit_price  numeric(10,2) not null default 0,
  unit        text not null default 'unité',
  tva_rate    numeric(4,2) not null default 20,
  created_at  timestamptz not null default now()
);
alter table public.products enable row level security;

drop policy if exists "Users can CRUD own products" on public.products;
create policy "Users can CRUD own products"
  on public.products for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── invoices ─────────────────────────────────────────────────────────────────
create table if not exists public.invoices (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references public.users_profile on delete cascade,
  client_id      uuid not null references public.clients on delete restrict,
  invoice_number text not null,
  type           text not null default 'invoice',
  status         text not null default 'draft',
  issue_date     date not null default current_date,
  due_date       date,
  subtotal_ht    numeric(10,2) not null default 0,
  tva_amount     numeric(10,2) not null default 0,
  total_ttc      numeric(10,2) not null default 0,
  discount       numeric(10,2) not null default 0,
  notes          text,
  payment_terms  text,
  footer_text    text,
  template_id    text not null default 'modern',
  pdf_url        text,
  sent_at        timestamptz,
  paid_at        timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (user_id, invoice_number)
);
alter table public.invoices enable row level security;

drop policy if exists "Users can CRUD own invoices" on public.invoices;
create policy "Users can CRUD own invoices"
  on public.invoices for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists invoices_updated_at on public.invoices;
create trigger invoices_updated_at
  before update on public.invoices
  for each row execute procedure public.set_updated_at();

-- ─── invoice_lines ────────────────────────────────────────────────────────────
create table if not exists public.invoice_lines (
  id          uuid primary key default uuid_generate_v4(),
  invoice_id  uuid not null references public.invoices on delete cascade,
  product_id  uuid references public.products on delete set null,
  description text not null,
  quantity    numeric(10,3) not null default 1,
  unit        text not null default 'unité',
  unit_price  numeric(10,2) not null default 0,
  tva_rate    numeric(4,2) not null default 20,
  total_ht    numeric(10,2) not null default 0,
  position    int not null default 0
);
alter table public.invoice_lines enable row level security;

drop policy if exists "Users can CRUD own invoice lines" on public.invoice_lines;
create policy "Users can CRUD own invoice lines"
  on public.invoice_lines for all
  using (
    exists (
      select 1 from public.invoices
      where invoices.id = invoice_lines.invoice_id
        and invoices.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.invoices
      where invoices.id = invoice_lines.invoice_id
        and invoices.user_id = auth.uid()
    )
  );

-- ─── Atomic invoice number ────────────────────────────────────────────────────
create or replace function public.generate_invoice_number(p_user_id uuid)
returns text language plpgsql security definer as $$
declare
  v_prefix  text;
  v_counter int;
  v_year    text;
  v_number  text;
begin
  select invoice_prefix, invoice_counter
  into v_prefix, v_counter
  from public.users_profile
  where id = p_user_id
  for update;

  v_year   := to_char(current_date, 'YYYY');
  v_number := v_prefix || '-' || v_year || '-' || lpad(v_counter::text, 4, '0');

  update public.users_profile
  set invoice_counter = invoice_counter + 1
  where id = p_user_id;

  return v_number;
end;
$$;

-- ─── Storage buckets ──────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('invoices', 'invoices', false)
on conflict do nothing;

insert into storage.buckets (id, name, public)
values ('logos', 'logos', true)
on conflict do nothing;

drop policy if exists "Users can upload own invoices" on storage.objects;
create policy "Users can upload own invoices"
  on storage.objects for insert
  with check (bucket_id = 'invoices' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users can read own invoices" on storage.objects;
create policy "Users can read own invoices"
  on storage.objects for select
  using (bucket_id = 'invoices' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Anyone can read logos" on storage.objects;
create policy "Anyone can read logos"
  on storage.objects for select
  using (bucket_id = 'logos');

drop policy if exists "Users can upload own logos" on storage.objects;
create policy "Users can upload own logos"
  on storage.objects for insert
  with check (bucket_id = 'logos' and auth.uid()::text = (storage.foldername(name))[1]);
