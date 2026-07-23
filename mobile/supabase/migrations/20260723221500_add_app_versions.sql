-- Lets the app show an "update available" prompt to users still running an old build,
-- by comparing their local app version (app.json) against a minimum version set here.
-- Bump minimum_version manually (e.g. via the Supabase dashboard) whenever a release
-- fixes something that requires the update to take effect (client-only fixes, in
-- particular, never reach users who don't update).
CREATE TABLE public.app_versions (
  platform TEXT PRIMARY KEY CHECK (platform IN ('ios', 'android')),
  minimum_version TEXT NOT NULL,
  store_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read app_versions"
ON public.app_versions
FOR SELECT
TO authenticated
USING (true);

-- Seeded at the current shipped version, so nobody is prompted until an admin raises it.
INSERT INTO public.app_versions (platform, minimum_version, store_url)
VALUES ('android', '2.2.3', 'https://play.google.com/store/apps/details?id=com.gotransit');
