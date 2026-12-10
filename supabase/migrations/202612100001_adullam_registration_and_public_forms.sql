-- Grace Breed International Ministries
-- Adullam 2026 registration, contact messages, newsletter subscribers and gallery seed.
-- Apply after 202612030001_grace_breed_foundation.sql and 202612030002_restrict_function_grants.sql.

begin;

-- ---------------------------------------------------------------------------
-- Event registrations: participant details, reference, status and email state
-- ---------------------------------------------------------------------------
alter table public.event_registrations
  add column if not exists registration_reference text,
  add column if not exists church_ministry text,
  add column if not exists city text,
  add column if not exists email_status text not null default 'pending',
  add column if not exists email_error text,
  add column if not exists consent_given boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

-- Normalise any existing addresses before adding the case-insensitive uniqueness rule.
update public.event_registrations set email = lower(trim(email)) where email <> lower(trim(email));

-- Backfill references for existing rows, then require a reference for every registration.
update public.event_registrations
set registration_reference = 'GBI-ADL-' || to_char(coalesce(registered_at, now()), 'YYYY') || '-' ||
  upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))
where registration_reference is null;

alter table public.event_registrations
  alter column registration_reference set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'event_registrations_email_status_check'
      and conrelid = 'public.event_registrations'::regclass
  ) then
    alter table public.event_registrations
      add constraint event_registrations_email_status_check
      check (email_status in ('pending', 'sent', 'partial', 'failed', 'not_configured'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_registrations_church_length_check'
      and conrelid = 'public.event_registrations'::regclass
  ) then
    alter table public.event_registrations
      add constraint event_registrations_church_length_check
      check (church_ministry is null or length(church_ministry) <= 160);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_registrations_city_length_check'
      and conrelid = 'public.event_registrations'::regclass
  ) then
    alter table public.event_registrations
      add constraint event_registrations_city_length_check
      check (city is null or length(city) <= 100);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_registrations_phone_length_check'
      and conrelid = 'public.event_registrations'::regclass
  ) then
    alter table public.event_registrations
      add constraint event_registrations_phone_length_check
      check (phone is null or length(phone) <= 25);
  end if;
end $$;

create unique index if not exists event_registrations_reference_idx
  on public.event_registrations(registration_reference);

-- Case-insensitive duplicate prevention. If historical duplicates exist, the index is
-- skipped rather than failing the migration; review those rows and re-run this block.
do $$
begin
  if not exists (
    select 1
    from public.event_registrations
    group by event_id, lower(email)
    having count(*) > 1
  ) then
    create unique index if not exists event_registrations_event_email_lower_idx
      on public.event_registrations(event_id, lower(email));
  end if;
end $$;

create index if not exists event_registrations_search_name_idx
  on public.event_registrations(lower(full_name));
create index if not exists event_registrations_search_phone_idx
  on public.event_registrations(phone);

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_event_registrations_updated_at'
      and tgrelid = 'public.event_registrations'::regclass
  ) then
    create trigger set_event_registrations_updated_at
      before update on public.event_registrations
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- Public submissions go through the server route with server-side validation and the
-- service role. Direct anonymous inserts are therefore removed.
revoke insert on public.event_registrations from anon, authenticated;
revoke insert (full_name, email, phone, event_id) on public.event_registrations from anon, authenticated;
drop policy if exists registrations_insert on public.event_registrations;

-- Existing authenticated admin policy remains in force:
-- registrations_manage allows super_admin and ministry_admin to read/update/delete.

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  email text not null check (length(email) between 5 and 254),
  phone text check (phone is null or length(phone) <= 25),
  subject text not null check (length(trim(subject)) between 3 and 160),
  message text not null check (length(trim(message)) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_status_date_idx
  on public.contact_messages(status, created_at desc);
create index if not exists contact_messages_email_idx
  on public.contact_messages(lower(email));

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant all on public.contact_messages to service_role;
grant select, update, delete on public.contact_messages to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contact_messages' and policyname = 'contact_messages_admin_read') then
    create policy contact_messages_admin_read on public.contact_messages
      for select to authenticated
      using (public.has_any_role(array['super_admin','ministry_admin']));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contact_messages' and policyname = 'contact_messages_admin_manage') then
    create policy contact_messages_admin_manage on public.contact_messages
      for update to authenticated
      using (public.has_any_role(array['super_admin','ministry_admin']))
      with check (public.has_any_role(array['super_admin','ministry_admin']));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contact_messages' and policyname = 'contact_messages_admin_delete') then
    create policy contact_messages_admin_delete on public.contact_messages
      for delete to authenticated
      using (public.has_any_role(array['super_admin','ministry_admin']));
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_contact_messages_updated_at'
      and tgrelid = 'public.contact_messages'::regclass
  ) then
    create trigger set_contact_messages_updated_at
      before update on public.contact_messages
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Newsletter subscribers
-- ---------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(email) between 5 and 254),
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant all on public.newsletter_subscribers to service_role;
grant select, update, delete on public.newsletter_subscribers to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'newsletter_subscribers' and policyname = 'newsletter_subscribers_admin_read') then
    create policy newsletter_subscribers_admin_read on public.newsletter_subscribers
      for select to authenticated
      using (public.has_any_role(array['super_admin','ministry_admin']));
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_newsletter_subscribers_updated_at'
      and tgrelid = 'public.newsletter_subscribers'::regclass
  ) then
    create trigger set_newsletter_subscribers_updated_at
      before update on public.newsletter_subscribers
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Adullam 2026 event
-- ---------------------------------------------------------------------------
insert into public.events (
  title, slug, description, short_description, category, event_type, featured_image,
  start_date, end_date, start_time, end_time, timezone, venue_name, venue_address,
  registration_enabled, registration_url, publication_status, featured, published_at
) values (
  'ADULLAM 12 HOURS PRAYER RETREAT',
  'adullam-12-hours-prayer-retreat',
  'Twelve hours of prevailing prayer, apostolic alignment and consecration under the theme ADULLAM: PRAY | PRESS | PREVAIL. Join Grace Breed International Ministries at the National Stadium, Gymnasium, Abuja.',
  'ADULLAM: PRAY | PRESS | PREVAIL — 12 hours of prayer and consecration.',
  'Prayer retreat',
  'physical',
  '/images/grace-breed-official.jpg',
  '2026-12-11',
  '2026-12-12',
  '18:00',
  '06:00',
  'Africa/Lagos',
  'National Stadium, Gymnasium',
  'National Stadium, Gymnasium, Abuja, Nigeria.',
  true,
  '/events/adullam-12-hours-prayer-retreat',
  'published',
  true,
  now()
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  short_description = excluded.short_description,
  category = excluded.category,
  event_type = excluded.event_type,
  featured_image = excluded.featured_image,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  timezone = excluded.timezone,
  venue_name = excluded.venue_name,
  venue_address = excluded.venue_address,
  registration_enabled = excluded.registration_enabled,
  registration_url = excluded.registration_url,
  publication_status = excluded.publication_status,
  featured = excluded.featured,
  published_at = coalesce(public.events.published_at, now()),
  updated_at = now();

-- ---------------------------------------------------------------------------
-- Gallery seed using the ministry's uploaded photographs
-- ---------------------------------------------------------------------------
insert into public.media_gallery (title, description, media_url, media_type, category, publication_status)
select seed.title, seed.description, seed.media_url, 'image', seed.category, 'published'
from (values
  ('Ministry gathering', 'Grace Breed International ministry gathering.', '/images/choir-1.jpg', 'Worship'),
  ('Worship and fellowship', 'Moments of worship and fellowship.', '/images/choir-2.jpg', 'Worship'),
  ('The ministry community', 'Members of the Grace Breed International community.', '/images/members.jpg', 'Community'),
  ('Apostolic and prophetic voice', 'Leadership and ministry in session.', '/images/pastor-1.jpg', 'Leadership')
) as seed(title, description, media_url, category)
where not exists (
  select 1 from public.media_gallery existing where existing.media_url = seed.media_url
);

commit;
