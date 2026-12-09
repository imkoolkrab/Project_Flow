-- 004: Close public access to registered_users.
--
-- Migration 002 created SELECT, INSERT and UPDATE policies with USING (true),
-- so anyone holding the public anon key could read every user's email and
-- change any user's role (including to 'admin').
--
-- This migration removes those policies and revokes table access from the
-- anon and authenticated roles. With RLS enabled and no policies, the table
-- is reachable only by the service role (Supabase dashboard / server code).
-- Release 1.0 does not sync users to the cloud (see userSyncService.ts).

DROP POLICY IF EXISTS "anon_insert" ON public.registered_users;
DROP POLICY IF EXISTS "anon_select" ON public.registered_users;
DROP POLICY IF EXISTS "anon_update" ON public.registered_users;

ALTER TABLE public.registered_users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.registered_users FROM anon, authenticated;
