create table if not exists public.products (
  id text primary key,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  category text not null,
  image text not null,
  label text not null,
  description text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  items jsonb not null,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null,
  total numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  payment_method text not null default 'esewa',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  transaction_uuid text unique not null,
  amount numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending', 'complete', 'failed')),
  gateway_response jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.payment_attempts enable row level security;

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products" on public.products for select using (active = true);

insert into public.products (id, name, price, category, image, label, description, sort_order) values
('doll', 'Crochet Doll – Pink Dress', 1200, 'Dolls', 'crochet-doll-pink-dress.png', 'Dolls', 'A soft, hand-crocheted doll wearing a beautiful pink dress. Made with love using premium quality yarn.', 1),
('rose', 'Rose Bouquet', 350, 'Crochet Flowers', 'rose-bouquet.png', 'Crochet Flowers', 'A cheerful bouquet of crocheted roses that stays in bloom all year.', 2),
('keyring', 'Cute Keyring', 150, 'Keyrings', 'cute-keyring.png', 'Keyrings', 'A small handmade keyring with warm gold details and a crocheted flower.', 3),
('dress', 'Crochet Dress – Pink', 800, 'Dresses', 'crochet-dress-pink.png', 'Dresses', 'A pretty pink crochet dress made for a special little wardrobe.', 4),
('sweater', 'Handmade Sweater', 1200, 'Sweaters', 'handmade-sweater.png', 'Sweaters', 'A cozy hand-crocheted sweater with a classic fair-isle inspired pattern.', 5),
('cute-doll', 'Crochet Doll – Cute Style', 1200, 'Dolls', 'crochet-doll-cute-style.png', 'Dolls', 'A sweet little doll made with care and a sunny pink crochet dress.', 6),
('cherry', 'Cherry Keyring', 150, 'Keyrings', 'cherry-keyring.png', 'Keyrings', 'A playful handmade keyring with cherry-red crocheted charms.', 7),
('cardigan', 'Crochet Cardigan', 1600, 'Sweaters', 'crochet-cardigan.png', 'Sweaters', 'A cream floral cardigan with a soft handmade finish and wooden buttons.', 8)
on conflict (id) do update set name = excluded.name, price = excluded.price, category = excluded.category, image = excluded.image, label = excluded.label, description = excluded.description, sort_order = excluded.sort_order;
