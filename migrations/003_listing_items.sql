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

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c1111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111111',
  '1920s oak dining table and six chairs', 'Rare antique',
  'Matched set in the dining room. Family believes it came from a Flint furniture maker.', 0
where exists (select 1 from listings where id = '11111111-1111-4111-8111-111111111111');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c1111111-1111-4111-8111-111111111102', '11111111-1111-4111-8111-111111111111',
  'Hand-stitched quilts and china cabinet', 'Collectible',
  'Quilts stored flat upstairs; china includes a partial floral dinner service.', 1
where exists (select 1 from listings where id = '11111111-1111-4111-8111-111111111111');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c1111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111111',
  'Garage hand tools and lawn equipment', 'Tools / workshop',
  'Wall of hand tools, two mowers, and boxed hardware.', 2
where exists (select 1 from listings where id = '11111111-1111-4111-8111-111111111111');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c2222222-2222-4222-8222-222222222201', '22222222-2222-4222-8222-222222222222',
  'Mid-century living room set', 'Designer furniture',
  'Sofa, two lounge chairs, and a walnut coffee table. Light wear on the arms.', 0
where exists (select 1 from listings where id = '22222222-2222-4222-8222-222222222222');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c2222222-2222-4222-8222-222222222202', '22222222-2222-4222-8222-222222222222',
  'Pyrex and holiday collectibles', 'Collectible',
  'Primary colors, Christmas, and a few promotional pieces in the basement.', 1
where exists (select 1 from listings where id = '22222222-2222-4222-8222-222222222222');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c3333333-3333-4333-8333-333333333301', '33333333-3333-4333-8333-333333333333',
  'Washer and dryer pair', 'Other item of interest',
  'Working pair in the laundry. Realtor wants them gone before listing photos.', 0
where exists (select 1 from listings where id = '33333333-3333-4333-8333-333333333333');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c3333333-3333-4333-8333-333333333302', '33333333-3333-4333-8333-333333333333',
  'Left-behind bedroom furniture', 'Designer furniture',
  'Two bedroom suites and garage shelving still in the vacant split-level.', 1
where exists (select 1 from listings where id = '33333333-3333-4333-8333-333333333333');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c4444444-4444-4444-8444-444444444401', '44444444-4444-4444-8444-444444444444',
  'Workshop tool chest and table saw', 'Tools / workshop',
  'Full chest, contractor saw, and wall of clamps in the detached shop.', 0
where exists (select 1 from listings where id = '44444444-4444-4444-8444-444444444444');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c4444444-4444-4444-8444-444444444402', '44444444-4444-4444-8444-444444444444',
  'Vintage porcelain signs', 'Rare antique',
  'Gas, feed, and lake signs stored along the shop wall.', 1
where exists (select 1 from listings where id = '44444444-4444-4444-8444-444444444444');

insert into listing_items (id, listing_id, name, kind, details, sort_order)
select 'c4444444-4444-4444-8444-444444444403', '44444444-4444-4444-8444-444444444444',
  'Sports memorabilia den', 'Collectible',
  'Signed balls, pennants, and a case of programs in the main-floor den.', 2
where exists (select 1 from listings where id = '44444444-4444-4444-8444-444444444444');
