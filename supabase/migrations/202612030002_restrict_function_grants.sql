begin;

revoke all on function public.audit_change() from public, anon, authenticated;
revoke all on function public.create_profile_for_user() from public, anon, authenticated;
revoke all on function public.guard_role_change() from public, anon, authenticated;
revoke all on function public.guard_membership_review() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.has_any_role(text[]) from public, anon, authenticated;
revoke all on function public.is_approved_member() from public, anon, authenticated;
grant execute on function public.has_any_role(text[]) to authenticated;
grant execute on function public.is_approved_member() to authenticated;

commit;
