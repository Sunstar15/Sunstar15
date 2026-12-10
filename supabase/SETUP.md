# Grace Breed database foundation

## Current stage

The SQL migration has been applied to the connected Supabase project. All 14 application tables have RLS enabled, all eight storage buckets are private, and the five signature programs are drafts. Anonymous checks confirmed the draft programs are hidden and private prayer requests, membership records, roles, and audit logs cannot be read. Role-specific, authenticated, and storage upload tests are still required before the dashboard or public integrations are built. `/admin` and `/admin/events` are non-functional previews and are not protected administrator interfaces. Do not use them to manage real information.

## Configuration

The connected integration supplies `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) for future clients. The development redirect variable is `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`. Never expose `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, database passwords, or other privileged credentials to the browser. No environment values are stored in this repository.

## Deployment and initial administration

Both `migrations/202612030001_grace_breed_foundation.sql` and `migrations/202612030002_restrict_function_grants.sql` have been applied to the currently connected Supabase project. For a separate fresh project, review and apply both in order through that project's connected Supabase migration tool. The foundation is transactional and does not modify the public website. It creates the five signature programs as drafts without inventing descriptions or dates. The second migration removes default anonymous function grants; anonymous RPC checks confirmed the role helpers are not executable.

The first super administrator must be provisioned by a trusted operator through a privileged, audited database operation after the real user has registered and verified their email. No default administrator or credentials are created. Subsequent role changes are restricted to super administrators; the policy and trigger prevent users changing their own roles. Determine the initial account explicitly before provisioning it.

All eight storage buckets are private. Public content media therefore needs a future server-controlled delivery mechanism that checks the associated record's publication state before issuing a short-lived signed URL; do not publish raw private object URLs. Profile photographs are scoped to each user's folder. Testimony media is limited to moderators until an authenticated submission path is designed.

Scheduled publication does not automatically occur in this foundation; a reliable authorized scheduler must be implemented and verified later. A role named `member` alone does not grant approved-member privileges; future member features must enforce `is_approved_member()` and their own ownership rules.

## Verification checklist before proceeding

- Inspect schema, foreign keys, indexes, grants, policies, storage bucket privacy and security-definer function grants.
- Test anonymous and authenticated users against drafts, private prayers, pending testimonies and other users' applications.
- Test every staff role's allowed and denied operations, including attempts to assign or change one's own roles.
- Exercise pending approval/rejection, rejected and suspended access, decision metadata, audit events and invalid status transitions.
- Test upload MIME and size restrictions, owner folder isolation, and media access for published versus unpublished records.
- Verify the signup profile trigger, email confirmation, session refresh and authentication before using the admin routes.
- Verify event publication, scheduling and archive behavior before connecting public pages.

No authentication, admin dashboard, public database integration, scheduler, or end-to-end permission tests are provided by this migration alone.
