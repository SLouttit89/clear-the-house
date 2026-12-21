alter table partners add column if not exists founding_partner boolean not null default false;
alter table partners add column if not exists specialties text[] not null default '{}';

alter table listings add column if not exists cleanout_offer_id uuid;

create table if not exists referrals (
  id uuid primary key,
  referrer_name text not null,
  firm text not null,
  role text not null,
  email text not null,
  phone text not null,
  city text not null,
  timeline text not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists referrals_created_idx on referrals (created_at desc);

update partners
   set specialties = array[specialty]
 where specialties = '{}';

update partners
   set founding_partner = true,
       specialties = case id
         when 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1' then array['Estate Sales', 'Buyouts', 'Donation Receipts']
         when 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2' then array['Auctions', 'Buyouts', 'Estate Sales']
         else specialties
       end
 where is_sample = true
   and status = 'approved';

update partners
   set specialties = array['Broom-Swept Cleanouts', 'Donation Receipts']
 where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
