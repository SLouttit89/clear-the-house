create table listings (
  id uuid primary key,
  title text not null,
  city text not null,
  zip text not null,
  property_type text not null,
  property_size text not null,
  categories text[] not null,
  deadline date,
  description text not null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  status text not null default 'active',
  accepted_offer_id uuid,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table listing_photos (
  id uuid primary key,
  listing_id uuid not null references listings(id),
  mime_type text not null,
  bytes bytea not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table partners (
  id uuid primary key,
  business_name text not null,
  contact_name text not null,
  specialty text not null,
  service_areas text not null,
  phone text not null,
  email text not null,
  website text,
  notes text,
  status text not null default 'pending',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table offers (
  id uuid primary key,
  listing_id uuid not null references listings(id),
  partner_id uuid references partners(id),
  business_name text not null,
  offer_type text not null,
  amount_cents integer,
  amount_min_cents integer,
  amount_max_cents integer,
  estate_commission_pct numeric(5,2),
  timeline text not null,
  terms text not null,
  status text not null default 'pending',
  platform_fee_cents integer,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index listings_status_idx on listings (status, created_at desc);
create index listing_photos_listing_idx on listing_photos (listing_id, sort_order);
create index offers_listing_idx on offers (listing_id, created_at);
create index partners_status_idx on partners (status, created_at desc);
