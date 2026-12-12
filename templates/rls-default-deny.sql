-- Default-deny row-level security (docs/security.md section 4).
-- 0002 enabled RLS on every table but created no policies, which already denies the
-- Supabase anon and authenticated roles. This migration makes the deny explicit and
-- adds a second layer:
--   1. A RESTRICTIVE policy "deny_all_by_default" on every table in public, for every
--      role that RLS applies to. Restrictive policies are ANDed with any permissive policy
--      added later, so a future grant to readers must also replace this policy on purpose.
--   2. On Supabase only: revoke table, sequence and function privileges in public from
--      anon and authenticated, and stop future tables getting them by default, so the
--      Data API returns "permission denied" instead of an empty result.
-- The app and the worker connect as the table owner, which RLS does not apply to (RLS is
-- not FORCED), so they are unaffected. service_role bypasses RLS on Supabase.
DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT c.relname
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND c.relname NOT LIKE '\_\_drizzle%'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.relname);
    EXECUTE format('DROP POLICY IF EXISTS deny_all_by_default ON public.%I', t.relname);
    EXECUTE format(
      'CREATE POLICY deny_all_by_default ON public.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (false) WITH CHECK (false)',
      t.relname);
  END LOOP;
END $$;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
    REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
    REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated;
  END IF;
END $$;
