CREATE OR REPLACE FUNCTION public.get_nearby_stops(
  user_lat DOUBLE PRECISION,
  user_lon DOUBLE PRECISION,
  radius_km DOUBLE PRECISION
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  distance_km DOUBLE PRECISION
)
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.id,
    s.name,
    s.latitude,
    s.longitude,
    (
      6371 * ACOS(
        COS(RADIANS(user_lat)) *
        COS(RADIANS(s.latitude)) *
        COS(RADIANS(s.longitude) - RADIANS(user_lon)) +
        SIN(RADIANS(user_lat)) *
        SIN(RADIANS(s.latitude))
      )
    ) AS distance_km
  FROM public.stops s
  WHERE
    s.latitude IS NOT NULL
    AND s.longitude IS NOT NULL
    AND (
      6371 * ACOS(
        COS(RADIANS(user_lat)) *
        COS(RADIANS(s.latitude)) *
        COS(RADIANS(s.longitude) - RADIANS(user_lon)) +
        SIN(RADIANS(user_lat)) *
        SIN(RADIANS(s.latitude))
      )
    ) <= radius_km
  ORDER BY distance_km;
$$;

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
