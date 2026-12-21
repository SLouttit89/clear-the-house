alter table partners add column if not exists applicant_sub text;

create index if not exists partners_applicant_sub_idx on partners (applicant_sub);
