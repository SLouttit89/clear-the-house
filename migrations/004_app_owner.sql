create table app_owner (
  id integer primary key,
  owner_sub text not null,
  claimed_at timestamptz not null default now(),
  constraint app_owner_singleton check (id = 1)
);
