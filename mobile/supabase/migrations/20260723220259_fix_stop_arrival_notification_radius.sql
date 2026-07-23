-- The notify_stop_arrival() trigger checked distance <= 0.15 km (150m), but the client-side
-- LOCATION_PROXIMITY_BOUNDARY_KM used to advance next_stop_id was 0.2 km (200m) — larger than
-- the notify radius. Since the app always advances next_stop_id before the bus gets close enough
-- to satisfy the notify check, notifications never fired. Both radii are now aligned to 100m
-- (see utils/location-utils.ts), with the client-side radius kept <= this one.
CREATE OR REPLACE FUNCTION private.notify_stop_arrival()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, net
SECURITY DEFINER
AS $$
DECLARE
  stop_lat DOUBLE PRECISION;
  stop_lon DOUBLE PRECISION;
  distance_km DOUBLE PRECISION;
  function_url TEXT;
  function_apikey TEXT;
BEGIN
  IF NEW.next_stop_id IS DISTINCT FROM OLD.next_stop_id THEN
    NEW.last_notified_stop_id := NULL;
  END IF;

  IF NEW.next_stop_id IS NULL
     OR NEW.current_latitude IS NULL
     OR NEW.current_longitude IS NULL
     OR NEW.last_notified_stop_id IS NOT DISTINCT FROM NEW.next_stop_id
  THEN
    RETURN NEW;
  END IF;

  SELECT s.latitude, s.longitude INTO stop_lat, stop_lon
  FROM public.stops s
  WHERE s.id = NEW.next_stop_id;

  IF stop_lat IS NULL OR stop_lon IS NULL THEN
    RETURN NEW;
  END IF;

  distance_km := 6371 * ACOS(
    LEAST(1, GREATEST(-1,
      COS(RADIANS(NEW.current_latitude)) * COS(RADIANS(stop_lat)) *
      COS(RADIANS(stop_lon) - RADIANS(NEW.current_longitude)) +
      SIN(RADIANS(NEW.current_latitude)) * SIN(RADIANS(stop_lat))
    ))
  );

  -- 0.1 km = 100 meters
  IF distance_km > 0.1 THEN
    RETURN NEW;
  END IF;

  NEW.last_notified_stop_id := NEW.next_stop_id;

  function_url := COALESCE(
    current_setting('app.settings.notify_stop_arrival_url', true),
    'https://ebpxsryfnoaqvlmrleng.supabase.co/functions/v1/notify-stop-arrival'
  );

  function_apikey := COALESCE(
    current_setting('app.settings.notify_stop_arrival_apikey', true),
    'sb_publishable_qhNUT2sNBiwwNmeoaI7sEw_YxD3lwRI'
  );

  PERFORM net.http_post(
    url := function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', function_apikey,
      'Authorization', 'Bearer ' || function_apikey
    ),
    body := jsonb_build_object(
      'bus_id', NEW.id,
      'bus_name', NEW.name,
      'stop_id', NEW.next_stop_id
    )
  );

  RETURN NEW;
END;
$$;
