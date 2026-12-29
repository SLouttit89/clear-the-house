-- Remove previously seeded demo listings, offers, and partner applications.
-- Safe to run more than once. Real rows stay because they are stored with is_sample = false.

-- Known seed IDs from the original demo data, in case a sample flag was cleared.
create temporary table sample_listing_ids (id uuid primary key) on commit drop;
insert into sample_listing_ids (id)
select id from listings
 where is_sample = true
    or id in (
      '11111111-1111-4111-8111-111111111111',
      '22222222-2222-4222-8222-222222222222',
      '33333333-3333-4333-8333-333333333333',
      '44444444-4444-4444-8444-444444444444'
    );

create temporary table sample_partner_ids (id uuid primary key) on commit drop;
insert into sample_partner_ids (id)
select id from partners
 where is_sample = true
    or id in (
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
    );

-- Real offers stay even if they pointed at a demo partner profile.
update offers
   set partner_id = null
 where is_sample = false
   and listing_id not in (select id from sample_listing_ids)
   and partner_id in (select id from sample_partner_ids);

create temporary table sample_offer_ids (id uuid primary key) on commit drop;
insert into sample_offer_ids (id)
select id from offers
 where is_sample = true
    or listing_id in (select id from sample_listing_ids)
    or id in (
      'b1111111-1111-4111-8111-111111111101',
      'b1111111-1111-4111-8111-111111111102',
      'b1111111-1111-4111-8111-111111111103',
      'b2222222-2222-4222-8222-222222222201',
      'b2222222-2222-4222-8222-222222222202',
      'b2222222-2222-4222-8222-222222222203',
      'b3333333-3333-4333-8333-333333333301',
      'b3333333-3333-4333-8333-333333333302',
      'b3333333-3333-4333-8333-333333333303',
      'b4444444-4444-4444-8444-444444444401',
      'b4444444-4444-4444-8444-444444444402',
      'b4444444-4444-4444-8444-444444444403'
    );

delete from photo_requests
 where listing_id in (select id from sample_listing_ids);

-- Keep a real request on a real listing if it only referenced a demo partner.
update photo_requests
   set partner_id = null
 where partner_id in (select id from sample_partner_ids);

delete from listing_photos
 where listing_id in (select id from sample_listing_ids);

delete from listing_items
 where listing_id in (select id from sample_listing_ids)
    or id in (
      'c1111111-1111-4111-8111-111111111101',
      'c1111111-1111-4111-8111-111111111102',
      'c1111111-1111-4111-8111-111111111103',
      'c2222222-2222-4222-8222-222222222201',
      'c2222222-2222-4222-8222-222222222202',
      'c3333333-3333-4333-8333-333333333301',
      'c3333333-3333-4333-8333-333333333302',
      'c4444444-4444-4444-8444-444444444401',
      'c4444444-4444-4444-8444-444444444402',
      'c4444444-4444-4444-8444-444444444403'
    );

-- Keep real listings if they somehow pointed at a demo offer.
update listings
   set accepted_offer_id = null,
       status = case when status = 'accepted' then 'active' else status end
 where is_sample = false
   and id not in (select id from sample_listing_ids)
   and accepted_offer_id in (select id from sample_offer_ids);

update listings
   set cleanout_offer_id = null
 where is_sample = false
   and id not in (select id from sample_listing_ids)
   and cleanout_offer_id in (select id from sample_offer_ids);

delete from offers
 where id in (select id from sample_offer_ids);

delete from listings
 where id in (select id from sample_listing_ids);

delete from partners
 where id in (select id from sample_partner_ids);
