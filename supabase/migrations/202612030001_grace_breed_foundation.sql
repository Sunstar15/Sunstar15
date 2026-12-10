-- Grace Breed International: database foundation. Apply as one transaction.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '', email text, phone text, profile_photo text,
  country text, city text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_roles (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','ministry_admin','content_manager','membership_officer','community_moderator','member')),
  assigned_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), unique(user_id, role)
);
create index user_roles_role_idx on public.user_roles(role, user_id);
create table public.members (
  id uuid primary key default gen_random_uuid(), user_id uuid not null unique references auth.users(id) on delete cascade,
  membership_number text unique, application_status text not null default 'pending' check (application_status in ('pending','approved','rejected','suspended')),
  application_date timestamptz not null default now(), approval_date timestamptz, approved_by uuid references auth.users(id) on delete set null,
  rejection_reason text, membership_type text, additional_information jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (application_status <> 'rejected' or length(trim(coalesce(rejection_reason,''))) > 0),
  check (application_status <> 'approved' or approval_date is not null)
);
create index members_status_date_idx on public.members(application_status, application_date desc);
create table public.events (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique, description text, short_description text,
  category text, event_type text not null check(event_type in ('physical','online','hybrid')), featured_image text,
  start_date date not null, end_date date not null, start_time time, end_time time, timezone text not null default 'UTC',
  venue_name text, venue_address text, online_meeting_url text, registration_enabled boolean not null default false, registration_url text,
  publication_status text not null default 'draft' check(publication_status in ('draft','scheduled','published','postponed','cancelled','completed')),
  featured boolean not null default false, created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null, published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check(end_date >= start_date), check(end_date <> start_date or start_time is null or end_time is null or end_time >= start_time)
);
create index events_public_dates_idx on public.events(publication_status, start_date, end_date);
create table public.event_media (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade,
  file_url text not null, file_type text not null, caption text, uploaded_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create index event_media_event_idx on public.event_media(event_id);
create table public.event_registrations (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null check(length(trim(full_name)) between 1 and 200), email text not null check(length(email) between 3 and 254), phone text,
  registration_status text not null default 'registered' check(registration_status in ('registered','cancelled','attended')),
  registered_at timestamptz not null default now(), unique(event_id,email)
);
create index event_registrations_event_idx on public.event_registrations(event_id, registered_at desc);
create table public.programs (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique, description text, featured_image text,
  annual_program boolean not null default false, display_order integer not null default 0, featured boolean not null default false,
  publication_status text not null default 'draft' check(publication_status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index programs_public_order_idx on public.programs(publication_status, display_order);
create table public.program_editions (
  id uuid primary key default gen_random_uuid(), program_id uuid not null references public.programs(id) on delete cascade,
  title text not null, description text, start_date date, end_date date, media_url text,
  publication_status text not null default 'draft' check(publication_status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check(start_date is null or end_date is null or end_date >= start_date)
);
create index program_editions_program_idx on public.program_editions(program_id);
create table public.messages (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique, description text, speaker text,
  video_url text, thumbnail text, publication_status text not null default 'draft' check(publication_status in ('draft','published')),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index messages_publication_idx on public.messages(publication_status, published_at desc);
create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, full_name text not null,
  request text not null check(length(trim(request)) between 1 and 10000), privacy_status text not null default 'private' check(privacy_status in ('private','public')),
  moderation_status text not null default 'pending' check(moderation_status in ('pending','assigned','reviewed','closed')),
  assigned_to uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index prayer_requests_status_idx on public.prayer_requests(moderation_status, created_at desc);
create table public.testimonies (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, full_name text not null,
  testimony text not null check(length(trim(testimony)) between 1 and 10000), media_url text,
  approval_status text not null default 'pending' check(approval_status in ('pending','approved','rejected')),
  approved_by uuid references auth.users(id) on delete set null, published_at timestamptz, created_at timestamptz not null default now(),
  check(published_at is null or approval_status = 'approved')
);
create index testimonies_status_idx on public.testimonies(approval_status, created_at desc);
create table public.announcements (
  id uuid primary key default gen_random_uuid(), title text not null, content text not null, featured_image text,
  publication_status text not null default 'draft' check(publication_status in ('draft','published')),
  published_at timestamptz, created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index announcements_publication_idx on public.announcements(publication_status, published_at desc);
create table public.media_gallery (
  id uuid primary key default gen_random_uuid(), title text not null, description text, media_url text not null,
  media_type text not null check(media_type in ('image','video')), category text,
  publication_status text not null default 'draft' check(publication_status in ('draft','published')),
  uploaded_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create index media_gallery_publication_idx on public.media_gallery(publication_status, created_at desc);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
  action text not null, resource_type text not null, resource_id uuid, details jsonb not null default '{}'::jsonb,
  ip_address inet, created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs(created_at desc);
create index audit_logs_resource_idx on public.audit_logs(resource_type, resource_id);

-- The function owner reads the protected role table; callers cannot write roles through this helper.
create function public.has_any_role(allowed_roles text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.user_roles where user_id = (select auth.uid()) and role = any(allowed_roles));
$$;
revoke all on function public.has_any_role(text[]) from public;
grant execute on function public.has_any_role(text[]) to authenticated;
create function public.is_approved_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.members where user_id = (select auth.uid()) and application_status = 'approved');
$$;
revoke all on function public.is_approved_member() from public;
grant execute on function public.is_approved_member() to authenticated;
create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;
create function public.create_profile_for_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, email, full_name) values(new.id, new.email, left(coalesce(new.raw_user_meta_data->>'full_name',''),200)) on conflict(id) do nothing;
  return new;
end; $$;
revoke all on function public.create_profile_for_user() from public;
create trigger grace_breed_create_profile after insert on auth.users for each row execute function public.create_profile_for_user();

-- An authenticated super admin cannot change their own role or spoof the actor.
create function public.guard_role_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    if (tg_op = 'DELETE' and old.user_id = auth.uid()) or (tg_op = 'INSERT' and new.user_id = auth.uid()) or (tg_op = 'UPDATE' and (old.user_id = auth.uid() or new.user_id = auth.uid())) then
      raise exception 'Administrators cannot change their own roles';
    end if;
    if tg_op <> 'DELETE' then new.assigned_by := auth.uid(); end if;
  end if;
  if tg_op = 'DELETE' then return old; end if; return new;
end; $$;
revoke all on function public.guard_role_change() from public;
create trigger guard_role_change before insert or update or delete on public.user_roles for each row execute function public.guard_role_change();

create function public.guard_membership_review() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.user_id <> old.user_id then raise exception 'Membership ownership cannot be changed'; end if;
  if new.application_status is distinct from old.application_status then
    if auth.uid() is not null and auth.uid() = old.user_id then raise exception 'Administrators cannot review their own membership'; end if;
    if not ((old.application_status = 'pending' and new.application_status in ('approved','rejected')) or (old.application_status = 'approved' and new.application_status = 'suspended')) then
      raise exception 'Invalid membership status transition';
    end if;
    if new.application_status = 'approved' then
      new.approved_by := auth.uid(); new.approval_date := now(); new.rejection_reason := null;
    elsif new.application_status = 'rejected' then
      new.approved_by := null; new.approval_date := null;
    end if;
  elsif new.approval_date is distinct from old.approval_date or new.approved_by is distinct from old.approved_by then
    raise exception 'Approval metadata may only change with a status decision';
  end if;
  return new;
end; $$;
create trigger guard_membership_review before update on public.members for each row execute function public.guard_membership_review();

-- Record metadata only, not private submission contents.
create function public.audit_change() returns trigger language plpgsql security definer set search_path = '' as $$
declare row_id uuid; old_status text; new_status text;
begin
  if tg_op = 'DELETE' then row_id := old.id; else row_id := new.id; end if;
  if tg_table_name = 'members' then
    if tg_op <> 'INSERT' then old_status := old.application_status; end if;
    if tg_op <> 'DELETE' then new_status := new.application_status; end if;
  elsif tg_table_name = 'user_roles' then
    if tg_op <> 'INSERT' then old_status := old.role; end if;
    if tg_op <> 'DELETE' then new_status := new.role; end if;
  elsif tg_table_name in ('events','programs','messages','announcements','media_gallery','program_editions') then
    if tg_op <> 'INSERT' then old_status := old.publication_status; end if;
    if tg_op <> 'DELETE' then new_status := new.publication_status; end if;
  elsif tg_table_name = 'testimonies' then
    if tg_op <> 'INSERT' then old_status := old.approval_status; end if;
    if tg_op <> 'DELETE' then new_status := new.approval_status; end if;
  end if;
  insert into public.audit_logs(user_id, action, resource_type, resource_id, details)
    values(auth.uid(), lower(tg_op), tg_table_name, row_id, jsonb_strip_nulls(jsonb_build_object('from', old_status, 'to', new_status)));
  if tg_op = 'DELETE' then return old; end if; return new;
end; $$;
revoke all on function public.audit_change() from public;
do $$ declare t text; begin
  foreach t in array array['profiles','members','events','programs','program_editions','messages','prayer_requests','announcements'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',t);
  end loop;
  foreach t in array array['user_roles','members','events','programs','program_editions','messages','testimonies','announcements','media_gallery'] loop
    execute format('create trigger audit_changes after insert or update or delete on public.%I for each row execute function public.audit_change()',t);
  end loop;
end $$;

-- Access is denied unless both a grant and an applicable RLS policy allow it.
do $$ declare t text; begin
  foreach t in array array['profiles','user_roles','members','events','event_media','event_registrations','programs','program_editions','messages','prayer_requests','testimonies','announcements','media_gallery','audit_logs'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
end $$;
grant select, insert, update on public.profiles to authenticated;
create policy profiles_read on public.profiles for select to authenticated using (id = (select auth.uid()) or public.has_any_role(array['super_admin','ministry_admin','membership_officer']));
create policy profiles_insert on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant select, insert, update, delete on public.user_roles to authenticated;
create policy roles_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or public.has_any_role(array['super_admin']));
create policy roles_manage on public.user_roles for all to authenticated using (public.has_any_role(array['super_admin']) and user_id <> (select auth.uid())) with check (public.has_any_role(array['super_admin']) and user_id <> (select auth.uid()));
grant select, insert, update on public.members to authenticated;
create policy members_read on public.members for select to authenticated using (user_id = (select auth.uid()) or public.has_any_role(array['super_admin','ministry_admin','membership_officer']));
create policy members_apply on public.members for insert to authenticated with check (user_id = (select auth.uid()) and application_status = 'pending' and membership_number is null and approval_date is null and approved_by is null and rejection_reason is null);
create policy members_review on public.members for update to authenticated using (public.has_any_role(array['super_admin','ministry_admin','membership_officer'])) with check (public.has_any_role(array['super_admin','ministry_admin','membership_officer']));

-- Public rows are restricted to explicitly published content; scheduled records remain hidden.
grant select on public.events, public.programs, public.program_editions, public.messages, public.announcements, public.media_gallery, public.event_media, public.testimonies to anon, authenticated;
grant insert, update, delete on public.events, public.programs, public.program_editions, public.messages, public.announcements, public.media_gallery, public.event_media to authenticated;
create policy events_public on public.events for select to anon, authenticated using (publication_status in ('published','postponed','cancelled','completed') and published_at is not null and published_at <= now());
create policy programs_public on public.programs for select to anon, authenticated using (publication_status = 'published');
create policy editions_public on public.program_editions for select to anon, authenticated using (publication_status = 'published' and exists (select 1 from public.programs p where p.id = program_id and p.publication_status = 'published'));
create policy messages_public on public.messages for select to anon, authenticated using (publication_status = 'published' and published_at is not null and published_at <= now());
create policy announcements_public on public.announcements for select to anon, authenticated using (publication_status = 'published' and published_at is not null and published_at <= now());
create policy gallery_public on public.media_gallery for select to anon, authenticated using (publication_status = 'published');
create policy event_media_public on public.event_media for select to anon, authenticated using (exists(select 1 from public.events e where e.id = event_id and e.publication_status in ('published','postponed','cancelled','completed') and e.published_at is not null and e.published_at <= now()));
create policy testimonies_public on public.testimonies for select to anon, authenticated using (approval_status = 'approved' and published_at is not null and published_at <= now());
do $$ declare t text; begin
  foreach t in array array['events','programs','program_editions','messages','announcements','media_gallery','event_media'] loop
    execute format('create policy content_manage on public.%I for all to authenticated using (public.has_any_role(array[''super_admin'',''ministry_admin'',''content_manager''])) with check (public.has_any_role(array[''super_admin'',''ministry_admin'',''content_manager'']))',t);
  end loop;
end $$;

grant insert(full_name,email,phone,event_id) on public.event_registrations to anon, authenticated;
grant select, update, delete on public.event_registrations to authenticated;
create policy registrations_insert on public.event_registrations for insert to anon, authenticated with check (exists(select 1 from public.events e where e.id = event_id and e.publication_status = 'published' and e.published_at <= now() and e.registration_enabled));
create policy registrations_manage on public.event_registrations for all to authenticated using (public.has_any_role(array['super_admin','ministry_admin'])) with check (public.has_any_role(array['super_admin','ministry_admin']));
grant select, insert, update on public.prayer_requests to authenticated;
create policy prayers_read on public.prayer_requests for select to authenticated using (user_id = (select auth.uid()) or public.has_any_role(array['super_admin','ministry_admin','community_moderator']));
create policy prayers_submit on public.prayer_requests for insert to authenticated with check (user_id = (select auth.uid()) and privacy_status = 'private' and moderation_status = 'pending' and assigned_to is null);
create policy prayers_moderate on public.prayer_requests for update to authenticated using (public.has_any_role(array['super_admin','ministry_admin','community_moderator'])) with check (public.has_any_role(array['super_admin','ministry_admin','community_moderator']));
grant insert(user_id, full_name, testimony, media_url) on public.testimonies to authenticated;
grant update, delete on public.testimonies to authenticated;
create policy testimonies_submit on public.testimonies for insert to authenticated with check (user_id = (select auth.uid()) and approval_status = 'pending' and approved_by is null and published_at is null);
create policy testimonies_owner on public.testimonies for select to authenticated using (user_id = (select auth.uid()));
create policy testimonies_moderate on public.testimonies for all to authenticated using (public.has_any_role(array['super_admin','ministry_admin','community_moderator'])) with check (public.has_any_role(array['super_admin','ministry_admin','community_moderator']));
grant select on public.audit_logs to authenticated;
create policy audit_read on public.audit_logs for select to authenticated using (public.has_any_role(array['super_admin']));

insert into public.programs(title,slug,annual_program,display_order) values
 ('EED Prophetic Prayer Force','eed-prophetic-prayer-force',true,1),
 ('Early Morning Prayers','early-morning-prayers',true,2),
 ('Threshold Encounter','threshold-encounter',true,3),
 ('Watchers Night of Mercy','watchers-night-of-mercy',true,4),
 ('Adullam Prayer Retreat','adullam-prayer-retreat',true,5);

-- Private buckets: publication requires a future server-side authorized delivery path.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('profile-photos','profile-photos',false,5242880,array['image/jpeg','image/png','image/webp']),
 ('event-posters','event-posters',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('event-media','event-media',false,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']),
 ('program-media','program-media',false,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']),
 ('sermon-thumbnails','sermon-thumbnails',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('testimony-media','testimony-media',false,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']),
 ('announcements','announcements',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('ministry-gallery','ministry-gallery',false,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy profile_photos_owner on storage.objects for all to authenticated using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy managed_media_access on storage.objects for all to authenticated using (
  (bucket_id in ('event-posters','event-media','program-media','sermon-thumbnails','announcements','ministry-gallery') and public.has_any_role(array['super_admin','ministry_admin','content_manager'])) or
  (bucket_id = 'testimony-media' and public.has_any_role(array['super_admin','ministry_admin','community_moderator']))
) with check (
  (bucket_id in ('event-posters','event-media','program-media','sermon-thumbnails','announcements','ministry-gallery') and public.has_any_role(array['super_admin','ministry_admin','content_manager'])) or
  (bucket_id = 'testimony-media' and public.has_any_role(array['super_admin','ministry_admin','community_moderator']))
);
commit;
