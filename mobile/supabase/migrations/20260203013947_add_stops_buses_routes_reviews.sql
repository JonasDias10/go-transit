CREATE TABLE public.stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read stops"
ON public.stops
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert stops"
ON public.stops
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can update stops"
ON public.stops
FOR UPDATE
TO authenticated
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can delete stops"
ON public.stops
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE TABLE public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read routes"
ON public.routes
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert routes"
ON public.routes
FOR INSERT
TO authenticated  
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can update routes"
ON public.routes
FOR UPDATE
TO authenticated
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can delete routes"
ON public.routes
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE TABLE public.buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  schedule TEXT[] NOT NULL,
  seats INT NOT NULL,
  taken_seats INT NOT NULL DEFAULT 0,
  license_plate TEXT NOT NULL UNIQUE,
  current_latitude DOUBLE PRECISION,
  current_longitude DOUBLE PRECISION,
  next_stop_id UUID REFERENCES public.stops(id) ON DELETE SET NULL,
  eta_to_next_stop_in_seconds INT DEFAULT 0,
  on_route BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read buses"
ON public.buses
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert buses"
ON public.buses
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can update buses"
ON public.buses
FOR UPDATE
TO authenticated
USING (public.has_role('ADMIN') OR public.has_role('DRIVER'))
WITH CHECK (public.has_role('ADMIN') OR public.has_role('DRIVER'));

CREATE POLICY "Admins can delete buses"
ON public.buses
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE TABLE public.bus_routes (
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  PRIMARY KEY (bus_id, route_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bus_routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read bus_routes"
ON public.bus_routes
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert bus_routes"
ON public.bus_routes
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can delete bus_routes"
ON public.bus_routes
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE POLICY "Admins can update bus_routes"
ON public.bus_routes
FOR UPDATE
TO authenticated  
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE TABLE public.route_stops (
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  stop_id UUID NOT NULL REFERENCES public.stops(id) ON DELETE CASCADE,
  order_in_route INT NOT NULL,
  PRIMARY KEY (route_id, stop_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.route_stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read route_stops"
ON public.route_stops
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert route_stops"
ON public.route_stops
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can delete route_stops"
ON public.route_stops
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE POLICY "Admins can update route_stops"
ON public.route_stops
FOR UPDATE
TO authenticated  
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE TABLE public.bus_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bus_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own reviews or admins can read all"
ON public.bus_reviews
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()) OR public.has_role('ADMIN'));

CREATE POLICY "Users can insert own reviews"
ON public.bus_reviews
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own reviews"
ON public.bus_reviews
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Admins can delete any review"
ON public.bus_reviews
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));
