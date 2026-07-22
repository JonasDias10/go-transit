-- Supabase's hosted platform auto-grants these privileges when a project is provisioned,
-- which is why this was never needed against production. A local `supabase start` stack
-- only has what's in these migrations, so every table needs it granted explicitly here.
-- service_role is included because Edge Functions (e.g. notify-stop-arrival) query these
-- tables directly with the service role key to bypass RLS.
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role, anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated, service_role, anon;
