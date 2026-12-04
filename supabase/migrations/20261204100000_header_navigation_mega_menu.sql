create table if not exists public.header_nav_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 80),
  title_ar text not null default '' check (length(btrim(title_ar)) <= 80),
  slug_or_url text not null check (slug_or_url ~* '^(https://|/[^/])'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  has_mega_menu boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.mega_menu_links (
  id uuid primary key default gen_random_uuid(),
  parent_nav_id uuid not null references public.header_nav_items(id) on delete cascade,
  column_type text not null check (column_type in ('quick_links', 'shop_by')),
  section_heading text not null default '' check (length(btrim(section_heading)) <= 80),
  section_heading_ar text not null default '' check (length(btrim(section_heading_ar)) <= 80),
  title text not null check (length(btrim(title)) between 1 and 100),
  title_ar text not null default '' check (length(btrim(title_ar)) <= 100),
  subtitle text not null default '' check (length(btrim(subtitle)) <= 180),
  subtitle_ar text not null default '' check (length(btrim(subtitle_ar)) <= 180),
  target_url text not null check (target_url ~* '^(https://|/[^/])'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.mega_menu_cards (
  id uuid primary key default gen_random_uuid(),
  parent_nav_id uuid not null references public.header_nav_items(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 100),
  title_ar text not null default '' check (length(btrim(title_ar)) <= 100),
  description text not null default '' check (length(btrim(description)) <= 320),
  description_ar text not null default '' check (length(btrim(description_ar)) <= 320),
  image_url text not null check (image_url ~* '^(https?://|data:image/)'),
  target_url text not null check (target_url ~* '^(https://|/[^/])'),
  linked_product_or_category_id text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists header_nav_items_active_order_idx
  on public.header_nav_items (is_active, sort_order, id);
create index if not exists mega_menu_links_parent_order_idx
  on public.mega_menu_links (parent_nav_id, is_active, sort_order, id);
create index if not exists mega_menu_cards_parent_order_idx
  on public.mega_menu_cards (parent_nav_id, is_active, sort_order, id);

alter table public.header_nav_items enable row level security;
alter table public.mega_menu_links enable row level security;
alter table public.mega_menu_cards enable row level security;

grant select on public.header_nav_items, public.mega_menu_links, public.mega_menu_cards to anon, authenticated;
grant insert, update, delete on public.header_nav_items, public.mega_menu_links, public.mega_menu_cards to authenticated;

create policy "Anyone can read active header navigation"
  on public.header_nav_items for select to anon, authenticated using (is_active);
create policy "Admins can read all header navigation"
  on public.header_nav_items for select to authenticated using (public.is_roelix_admin());
create policy "Admins can manage header navigation"
  on public.header_nav_items for all to authenticated
  using (public.is_roelix_admin()) with check (public.is_roelix_admin());

create policy "Anyone can read active mega menu links"
  on public.mega_menu_links for select to anon, authenticated using (is_active);
create policy "Admins can read all mega menu links"
  on public.mega_menu_links for select to authenticated using (public.is_roelix_admin());
create policy "Admins can manage mega menu links"
  on public.mega_menu_links for all to authenticated
  using (public.is_roelix_admin()) with check (public.is_roelix_admin());

create policy "Anyone can read active mega menu cards"
  on public.mega_menu_cards for select to anon, authenticated using (is_active);
create policy "Admins can read all mega menu cards"
  on public.mega_menu_cards for select to authenticated using (public.is_roelix_admin());
create policy "Admins can manage mega menu cards"
  on public.mega_menu_cards for all to authenticated
  using (public.is_roelix_admin()) with check (public.is_roelix_admin());

notify pgrst, 'reload schema';
