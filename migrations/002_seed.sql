-- Sample Michigan marketplace data for demo and testing. Marked is_sample = true.

insert into partners (
  id, business_name, contact_name, specialty, service_areas, phone, email, website, notes, status, is_sample
) values
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  'Great Lakes Estate Co.',
  'Sample Contact — Mara Ellison',
  'Estate Sales',
  'Oakland, Genesee, Livingston',
  '248-555-0142',
  'sample.greatlakes@example.com',
  'https://example.com/great-lakes-estate',
  'Sample founding partner profile. Full-service estate sales with leftover donation and broom-clean finish.',
  'approved',
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  'Thumb Coast Auction House',
  'Sample Contact — Dale Brennan',
  'Auction House',
  'Genesee, Lapeer, Tuscola, Oakland',
  '810-555-0198',
  'sample.thumbcoast@example.com',
  'https://example.com/thumb-coast-auction',
  'Sample founding partner profile. On-site and catalog auctions for tools, antiques, and farm collections.',
  'approved',
  true
),
(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  'Huron Valley Cleanout Crew',
  'Sample Contact — Priya Shah',
  'Junk Removal/Cleanout',
  'Livingston, Washtenaw, Oakland',
  '734-555-0176',
  'sample.huronvalley@example.com',
  'https://example.com/huron-valley-cleanout',
  'Sample founding partner profile. Same-week whole-house cleanouts with donation sorting.',
  'contacted',
  true
);

insert into listings (
  id, title, city, zip, property_type, property_size, categories, deadline, description,
  contact_name, contact_email, contact_phone, status, is_sample
) values
(
  '11111111-1111-4111-8111-111111111111',
  'Holly family home — antiques, oak furniture, and a packed garage',
  'Holly',
  '48442',
  'Two-story colonial',
  '4 bed / 2.5 bath · about 2,400 sq ft',
  array['Antiques', 'Furniture', 'Household goods', 'Full cleanout'],
  '2027-01-18',
  'Settling a parent''s estate in Holly. Dining room holds a 1920s oak table and six chairs, plus china, quilts, and a basement of holiday décor. Garage is full of hand tools and lawn equipment. Family wants the house empty before a February listing.',
  'Sample Homeowner — Ellen Ward',
  'sample.holly@example.com',
  '248-555-0101',
  'active',
  true
),
(
  '22222222-2222-4222-8222-222222222222',
  'Fenton ranch downsizing — furniture, kitchen, and collectibles',
  'Fenton',
  '48430',
  'Ranch',
  '3 bed / 2 bath · about 1,650 sq ft',
  array['Furniture', 'Collectibles', 'Household goods'],
  '2027-02-06',
  'Owners are moving to a condo and need most of the ranch cleared. Living room set, two bedroom suites, Pyrex and holiday collectibles, and a finished basement rec room. Prefer a sale if the net is strong; otherwise a clean buyout.',
  'Sample Homeowner — Chris Lang',
  'sample.fenton@example.com',
  '810-555-0102',
  'active',
  true
),
(
  '33333333-3333-4333-8333-333333333333',
  'Grand Blanc listing prep — vacant house with remaining contents',
  'Grand Blanc',
  '48439',
  'Split-level',
  '3 bed / 1.5 bath · about 1,800 sq ft',
  array['Furniture', 'Household goods', 'Full cleanout'],
  '2027-01-09',
  'Realtor preparing a vacant Grand Blanc split-level. Previous owners left bedroom furniture, a washer and dryer, garage shelving, and boxed kitchenware. Need a fast path so photos and showings can start next month.',
  'Sample Realtor — Nina Patel',
  'sample.grandblanc@example.com',
  '810-555-0103',
  'active',
  true
),
(
  '44444444-4444-4444-8444-444444444444',
  'Brighton workshop estate — tools, sporting goods, and collectibles',
  'Brighton',
  '48116',
  'Cape Cod with detached workshop',
  '3 bed / 2 bath · about 1,900 sq ft plus 600 sq ft shop',
  array['Tools', 'Collectibles', 'Antiques', 'Full cleanout'],
  '2027-02-20',
  'Executor handling a Brighton estate. Detached workshop has a full tool chest, table saw, fishing gear, and vintage signs. House still has furniture and a den of sports memorabilia. Looking for competing buyout, auction, and cleanout numbers.',
  'Sample Executor — Robert Keene',
  'sample.brighton@example.com',
  '810-555-0104',
  'active',
  true
);

insert into offers (
  id, listing_id, partner_id, business_name, offer_type, amount_cents, amount_min_cents, amount_max_cents,
  estate_commission_pct, timeline, terms, status, is_sample
) values
(
  'b1111111-1111-4111-8111-111111111101',
  '11111111-1111-4111-8111-111111111111',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  'Heritage Buyers LLC',
  'buyout',
  240000,
  null, null, null,
  'Pickup within 6 days of acceptance',
  'Guaranteed buyout of agreed antiques, furniture, and garage tools. Partner pays the homeowner and hauls purchased items. Remaining trash is not included.',
  'pending',
  true
),
(
  'b1111111-1111-4111-8111-111111111102',
  '11111111-1111-4111-8111-111111111111',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  'Great Lakes Estate Co.',
  'estate_sale',
  null,
  350000, 500000, 35.00,
  'Sale weekend in 3 weeks, cleanout the following Monday',
  'Company stages and runs a two-day estate sale, then clears unsold household goods. Estimated net is after the 35% company commission. Donation receipts provided.',
  'pending',
  true
),
(
  'b1111111-1111-4111-8111-111111111103',
  '11111111-1111-4111-8111-111111111111',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  'Oakland Cleanout Crew',
  'cleanout',
  85000,
  null, null, null,
  'Complete cleanout in 2 days',
  'Homeowner pays for a full broom-clean of house, basement, and garage. Crew donates usable goods and hauls the rest. No payout for contents.',
  'pending',
  true
),
(
  'b2222222-2222-4222-8222-222222222201',
  '22222222-2222-4222-8222-222222222222',
  null,
  'Fenton Furniture Buyers',
  'buyout',
  180000,
  null, null, null,
  'Walkthrough this week, pickup in 5 days',
  'Buyout of living room set, bedroom suites, and selected collectibles. Payment at pickup. Kitchenware left for a later cleanout if needed.',
  'pending',
  true
),
(
  'b2222222-2222-4222-8222-222222222202',
  '22222222-2222-4222-8222-222222222222',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
  'Great Lakes Estate Co.',
  'estate_sale',
  null,
  220000, 310000, 35.00,
  'Sale in 18 days',
  'Estate sale focused on furniture and collectibles. Estimated homeowner net after 35% commission. Unsold items donated or hauled.',
  'pending',
  true
),
(
  'b2222222-2222-4222-8222-222222222203',
  '22222222-2222-4222-8222-222222222222',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  'Huron Valley Cleanout Crew',
  'cleanout',
  62000,
  null, null, null,
  'One-day cleanout next week',
  'Homeowner pays for a complete ranch cleanout, including basement. Donation drop-off included.',
  'pending',
  true
),
(
  'b3333333-3333-4333-8333-333333333301',
  '33333333-3333-4333-8333-333333333333',
  null,
  'Genesee Property Buyers',
  'buyout',
  290000,
  null, null, null,
  'Purchase and removal in 4 days',
  'Buyout of remaining furniture, appliances, and garage shelving so the listing can be photographed empty.',
  'pending',
  true
),
(
  'b3333333-3333-4333-8333-333333333302',
  '33333333-3333-4333-8333-333333333333',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  'Thumb Coast Auction House',
  'estate_sale',
  null,
  410000, 560000, 30.00,
  'Catalog photos in 5 days, auction in 12 days',
  'On-site auction of remaining contents. Estimated net after a 30% auction commission. House left broom-clean after pickup day.',
  'pending',
  true
),
(
  'b3333333-3333-4333-8333-333333333303',
  '33333333-3333-4333-8333-333333333333',
  null,
  'Rapid Vacate Cleanouts',
  'cleanout',
  110000,
  null, null, null,
  '48-hour vacant-house cleanout',
  'Homeowner or realtor pays for a fast full cleanout, including appliances and garage. Built for listing deadlines.',
  'pending',
  true
),
(
  'b4444444-4444-4444-8444-444444444401',
  '44444444-4444-4444-8444-444444444444',
  null,
  'Michigan Tool & Sign Buyers',
  'buyout',
  320000,
  null, null, null,
  'Shop walkthrough in 3 days, payment at removal',
  'Guaranteed buyout of workshop tools, vintage signs, and selected memorabilia. House furniture quoted separately if needed.',
  'pending',
  true
),
(
  'b4444444-4444-4444-8444-444444444402',
  '44444444-4444-4444-8444-444444444444',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  'Thumb Coast Auction House',
  'estate_sale',
  null,
  280000, 390000, 30.00,
  'Preview Friday, auction Saturday in 2 weeks',
  'Auction of tools, sporting goods, and collectibles. Estimated homeowner net after 30% commission. Unsold shop contents can roll into a cleanout.',
  'pending',
  true
),
(
  'b4444444-4444-4444-8444-444444444403',
  '44444444-4444-4444-8444-444444444444',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  'Huron Valley Cleanout Crew',
  'cleanout',
  74000,
  null, null, null,
  'House and workshop cleared in 3 days',
  'Homeowner pays for a full cleanout of the Cape Cod and detached workshop after any items the family wants to keep are tagged.',
  'pending',
  true
);
