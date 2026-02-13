ALTER TABLE public.buses
ADD COLUMN operating_route_id UUID NULL
REFERENCES public.routes(id) ON DELETE SET NULL;

ALTER TABLE public.buses DROP COLUMN schedule;

CREATE TABLE public.bus_stop_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  stop_id UUID NOT NULL REFERENCES public.stops(id) ON DELETE CASCADE,
  scheduled_time TIME NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(bus_id, route_id, stop_id, scheduled_time)
);

ALTER TABLE public.bus_stop_times ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read bus_stop_times"
ON public.bus_stop_times
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert bus_stop_times"
ON public.bus_stop_times
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins can delete bus_stop_times"
ON public.bus_stop_times
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE POLICY "Admins can update bus_stop_times"
ON public.bus_stop_times
FOR UPDATE
TO authenticated  
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE OR REPLACE FUNCTION public.get_stops_by_bus_id(p_bus_id UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ,
  order_in_route INTEGER,
  scheduled_times TIME[]
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.id,
    s.name,
    s.latitude,
    s.longitude,
    s.created_at,
    rs.order_in_route,
    COALESCE(ARRAY_REMOVE(ARRAY_AGG(bst.scheduled_time ORDER BY bst.scheduled_time), NULL), '{}') AS scheduled_times
  FROM public.buses b
  JOIN public.route_stops rs
    ON rs.route_id = b.operating_route_id
  JOIN public.stops s
    ON s.id = rs.stop_id
  LEFT JOIN public.bus_stop_times bst
    ON bst.bus_id = b.id
   AND bst.stop_id = s.id
  WHERE b.id = p_bus_id
    AND b.operating_route_id IS NOT NULL
  GROUP BY s.id, s.name, s.latitude, s.longitude, s.created_at, rs.order_in_route
  ORDER BY rs.order_in_route;
$$;

CREATE OR REPLACE FUNCTION public.get_buses_by_stop_id(p_stop_id UUID)
RETURNS TABLE (
  id UUID,
  name TEXT,
  license_plate TEXT,
  seats INTEGER,
  taken_seats INTEGER,
  current_latitude DOUBLE PRECISION,
  current_longitude DOUBLE PRECISION,
  next_stop_id UUID,
  eta_to_next_stop_in_seconds INTEGER,
  on_route BOOLEAN,
  operating_route_id UUID,
  schedules TIME[]
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.name,
    b.license_plate,
    b.seats,
    b.taken_seats,
    b.current_latitude,
    b.current_longitude,
    b.next_stop_id,
    b.eta_to_next_stop_in_seconds,
    b.on_route,
    b.operating_route_id,
    COALESCE(ARRAY_REMOVE(ARRAY_AGG(bst.scheduled_time ORDER BY bst.scheduled_time), NULL), '{}') AS schedules
  FROM public.buses b
  JOIN public.bus_stop_times bst
    ON bst.bus_id = b.id
   AND bst.stop_id = p_stop_id
  GROUP BY
    b.id,
    b.name,
    b.license_plate,
    b.seats,
    b.taken_seats,
    b.current_latitude,
    b.current_longitude,
    b.next_stop_id,
    b.eta_to_next_stop_in_seconds,
    b.on_route,
    b.operating_route_id
  ORDER BY b.name;
$$;
