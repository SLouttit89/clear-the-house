alter table listing_photos add column if not exists caption text;
alter table listing_photos add column if not exists kind text not null default 'listing';
alter table listing_photos add column if not exists photo_request_id uuid;

create table if not exists photo_requests (
  id uuid primary key,
  listing_id uuid not null references listings(id),
  partner_id uuid references partners(id),
  business_name text not null,
  items text not null,
  note text,
  status text not null default 'open',
  fulfill_note text,
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);

create index if not exists photo_requests_listing_idx on photo_requests (listing_id, status, created_at desc);
create index if not exists photo_requests_status_idx on photo_requests (status, created_at desc);
