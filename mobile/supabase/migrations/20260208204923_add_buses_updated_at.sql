ALTER TABLE public.buses
ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TRIGGER set_buses_updated_at
BEFORE UPDATE ON public.buses
FOR EACH ROW
EXECUTE PROCEDURE public.set_updated_at();

DROP FUNCTION IF EXISTS public.get_nearby_buses(DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, BOOLEAN);

CREATE OR REPLACE FUNCTION public.get_nearby_buses(
  user_lat DOUBLE PRECISION,
  user_lon DOUBLE PRECISION,
  radius_km DOUBLE PRECISION,
  only_on_route BOOLEAN
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  license_plate TEXT,
  current_latitude DOUBLE PRECISION,
  current_longitude DOUBLE PRECISION,
  next_stop_id UUID,
  eta_to_next_stop_in_seconds INTEGER,
  on_route BOOLEAN,
  updated_at TIMESTAMPTZ,
  distance_km DOUBLE PRECISION
)
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.name,
    b.license_plate,
    b.current_latitude,
    b.current_longitude,
    b.next_stop_id,
    b.eta_to_next_stop_in_seconds,
    b.on_route,
    b.updated_at,
    (
      6371 * ACOS(
        COS(RADIANS(user_lat)) *
        COS(RADIANS(b.current_latitude)) *
        COS(RADIANS(b.current_longitude) - RADIANS(user_lon)) +
        SIN(RADIANS(user_lat)) *
        SIN(RADIANS(b.current_latitude))
      )
    ) AS distance_km
  FROM public.buses b
  WHERE
    b.current_latitude IS NOT NULL
    AND b.current_longitude IS NOT NULL
    AND user_lat IS NOT NULL
    AND user_lon IS NOT NULL
    AND (
      only_on_route IS NULL
      OR b.on_route = only_on_route
    )
    AND (
      6371 * ACOS(
        COS(RADIANS(user_lat)) *
        COS(RADIANS(b.current_latitude)) *
        COS(RADIANS(b.current_longitude) - RADIANS(user_lon)) +
        SIN(RADIANS(user_lat)) *
        SIN(RADIANS(b.current_latitude))
      )
    ) <= radius_km
  ORDER BY distance_km;
$$;
