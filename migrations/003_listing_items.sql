create table listing_items (
  id uuid primary key,
  listing_id uuid not null references listings(id),
  name text not null,
  kind text not null,
  details text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index listing_items_listing_idx on listing_items (listing_id, sort_order);
