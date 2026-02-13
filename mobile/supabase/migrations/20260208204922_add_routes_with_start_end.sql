
CREATE VIEW public.routes_with_start_end
WITH (SECURITY_INVOKER = ON)
AS
SELECT
  r.id,
  r.name,

  JSONB_BUILD_OBJECT(
    'id', ss.id,
    'name', ss.name,
    'latitude', ss.latitude,
    'longitude', ss.longitude,
    'order_in_route', rs_start.order_in_route
  ) AS start_stop,

  JSONB_BUILD_OBJECT(
    'id', es.id,
    'name', es.name,
    'latitude', es.latitude,
    'longitude', es.longitude,
    'order_in_route', rs_end.order_in_route
  ) AS end_stop

FROM routes r

LEFT JOIN LATERAL (
  SELECT
    rs.route_id,
    rs.stop_id,
    rs.order_in_route,
    rs.created_at
  FROM route_stops rs
  WHERE rs.route_id = r.id
  ORDER BY rs.order_in_route ASC
  LIMIT 1
) rs_start ON TRUE

LEFT JOIN stops ss ON ss.id = rs_start.stop_id

LEFT JOIN LATERAL (
  SELECT
    rs.route_id,
    rs.stop_id,
    rs.order_in_route,
    rs.created_at
  FROM route_stops rs
  WHERE rs.route_id = r.id
  ORDER BY rs.order_in_route DESC
  LIMIT 1
) rs_end ON TRUE

LEFT JOIN stops es ON es.id = rs_end.stop_id;
