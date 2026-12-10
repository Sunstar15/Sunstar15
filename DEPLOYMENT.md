# Grace Breed International Ministries — deployment and handover

This project is the Grace Breed International Ministries website and administration
workspace, built with Next.js 16, React 19, Tailwind CSS v4 and Supabase.

The Adullam 12 Hours Prayer Retreat registration system is complete in code. Live
database writes, confirmation email delivery and the final QR code require the
credentials and production domain listed below. The application deliberately refuses
to pretend those services are available until they are configured.

## 1. Required environment variables

Copy `.env.example` to `.env.local` for local work, and set the same values in the
hosting provider for production. Never commit real secrets.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Final public `https://` origin. Used for canonical URLs, Open Graph metadata and the registration QR code. Localhost is rejected. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon / publishable key (browser-safe). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by public form API routes. Never expose it to the browser. |
| `RESEND_API_KEY` | Resend API key for transactional email. |
| `RESEND_FROM_EMAIL` | Verified Resend sender, e.g. `Grace Breed International <registrations@your-domain.example>`. |
| `REGISTRATION_NOTIFICATION_EMAIL` | Registration notification inbox. Defaults to `gracebreedinternational@gmail.com`. |

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is also accepted instead of the anon key.

## 2. Database setup

Create a Supabase project, then apply the migrations in order using the Supabase SQL
editor, Supabase CLI, or another Postgres client:

1. `supabase/migrations/202612030001_grace_breed_foundation.sql`
2. `supabase/migrations/202612030002_restrict_function_grants.sql`
3. `supabase/migrations/202612100001_adullam_registration_and_public_forms.sql`

The final migration:

- adds the registration reference, church/ministry, city, consent, email status and
  update timestamp to `event_registrations`;
- prevents duplicate registrations per event and email (case-insensitive where no
  historical duplicates exist);
- removes anonymous direct inserts to `event_registrations` (all public writes go
  through the server API with the service role);
- creates `contact_messages` and `newsletter_subscribers` with RLS;
- seeds the Adullam 2026 event and the initial gallery records.

### Provision the first super administrator

No administrator account is included in the repository. Create one in Supabase
Authentication, copy its user UUID, then run:

```sql
insert into public.user_roles (user_id, role)
values ('00000000-0000-0000-0000-000000000000', 'super_admin');
```

Sign in at `/admin/login`. The first super administrator can grant the other roles
from **Users & roles**. Roles are: `super_admin`, `ministry_admin`,
`content_manager`, `membership_officer`, `community_moderator`.

## 3. Email setup

Create a Resend account, verify the sending domain, then set `RESEND_API_KEY` and
`RESEND_FROM_EMAIL`. Until both are present, registrations are still stored and the
participant still receives a registration reference, but the email status is recorded
as `not_configured`. The admin register shows the exact status for each participant.

Two emails are sent per registration:

- a confirmation to the participant with their reference and event details;
- a notification to the ministry inbox (or `REGISTRATION_NOTIFICATION_EMAIL`).

## 4. Deployment

```bash
pnpm install
pnpm build
pnpm start
```

Set all environment variables in the hosting provider before the production build so
`NEXT_PUBLIC_SITE_URL` and the Supabase public values are available.

## 5. Verification after configuration

1. Open `/events/adullam-12-hours-prayer-retreat` and submit a registration.
2. Confirm the registration appears in `/admin/registrations` with a reference.
3. Confirm both emails arrive and the row's email status becomes `sent`.
4. Open `/api/qr/registration?download=1` and scan the PNG. It must open
   `https://<your-domain>/events/adullam-12-hours-prayer-retreat`.
5. Sign in at `/admin/login` and review each admin section.
6. Submit the contact, prayer, testimony and newsletter forms.

The QR endpoint intentionally returns HTTP 503 until `NEXT_PUBLIC_SITE_URL` (or a real
deployment origin header) is available. It never encodes a localhost URL.

To verify a QR image locally:

```bash
node scripts/verify-qr.mjs https://your-domain.example/events/adullam-12-hours-prayer-retreat
node scripts/decode-qr.mjs path/to/downloaded-qr.png
```

## 6. Security notes

- Public submissions use server-side validation, a honeypot field, a minimum form
  completion time, same-origin checks and per-IP / per-email rate limiting.
- The service role key is only imported by server code (`server-only`).
- Row Level Security restricts registrations and contact messages to
  `super_admin` / `ministry_admin`, content to content roles, and role management to
  `super_admin`.
- The rate limiter is in-process. A multi-instance deployment should add a shared
  store such as Upstash Redis at the platform edge.

## 7. Known limitations

- Membership applications and the member approval workflow are not connected to the
  `members` table. Account registration and sign-in are real Supabase auth flows, but
  the member status/dashboard/profile screens remain informational.
- The public gallery, events list, event detail pages and message library read
  published Supabase records when configured, and fall back to the supplied static
  content when they are not.
- No automated test suite is included. Verification performed for this handover:
  `pnpm typecheck`, `pnpm build`, production route smoke tests, API validation and
  not-configured gating tests, and QR generation/decoding against a production-shaped
  test origin.

## 8. Image usage and assets

The official logo and the event flyer are deliberately kept separate from ministry
photography:

- `public/images/grace-breed-transparent.png` — header, footer, admin shell, Adullam
  poster and other branding positions only.
- `public/images/grace-breed-logo.png` — alternate branding lock-up; not used as an
  editorial photograph.
- `public/images/grace-breed-official.jpg` — Adullam event publicity only (event
  record, Open Graph event image and structured data). It is not used for the "WHO WE
  ARE", "GET TO KNOW US" or programme imagery.
- `public/images/choir-1.jpg`, `choir-2.jpg`, `members.jpg`, `pastor-1.jpg` — supplied
  ministry photographs used for editorial and programme imagery, with descriptive alt
  text and `object-fit: cover`.

The four photographs were converted from the supplied PNG originals to web-optimised
JPEGs at quality 85 without changing dimensions, aspect ratio or composition. The PNG
originals remain in `public/images/` as source/back-compatible assets. When real
ministry photographs for a specific programme are supplied, replace the generic
gathering image for that programme rather than reusing the logo or flyer.
