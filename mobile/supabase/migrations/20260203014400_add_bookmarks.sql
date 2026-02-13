CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  bus_id UUID REFERENCES public.buses(id) ON DELETE CASCADE,
  stop_id UUID REFERENCES public.stops(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT one_target CHECK (
    (bus_id IS NOT NULL AND stop_id IS NULL) OR
    (bus_id IS NULL AND stop_id IS NOT NULL)
  )
);

ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own bookmarks"
ON public.bookmarks
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()) OR public.has_role('ADMIN'));

CREATE POLICY "Users can insert own bookmarks"
ON public.bookmarks
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()) OR public.has_role('ADMIN'));

CREATE POLICY "Users can delete own bookmarks"
ON public.bookmarks
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()) OR public.has_role('ADMIN'));

CREATE POLICY "Admins can update bookmarks"
ON public.bookmarks
FOR UPDATE
TO authenticated
USING (public.has_role('ADMIN'));