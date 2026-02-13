CREATE OR REPLACE FUNCTION public.save_route_with_relations(
    p_route_id UUID,
    p_name TEXT,
    p_stops JSONB,
    p_buses JSONB,
    p_schedules JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public 
AS $$
DECLARE
    new_route_id UUID;
BEGIN
    IF p_route_id IS NULL THEN
        INSERT INTO routes(name)
        VALUES (p_name)
        RETURNING id INTO new_route_id;
    ELSE
        UPDATE routes
        SET name = p_name
        WHERE id = p_route_id
        RETURNING id INTO new_route_id;
    END IF;

    DELETE FROM route_stops WHERE route_id = new_route_id;
    DELETE FROM bus_routes WHERE route_id = new_route_id;
    DELETE FROM bus_stop_times WHERE route_id = new_route_id;

    IF p_stops IS NOT NULL AND jsonb_array_length(p_stops) > 0 THEN
        INSERT INTO route_stops(route_id, stop_id, order_in_route)
        SELECT
            new_route_id,
            (stop->>'stop_id')::UUID,
            (stop->>'order_in_route')::INT
        FROM jsonb_array_elements(p_stops) AS stop;
    END IF;

    IF p_buses IS NOT NULL AND jsonb_array_length(p_buses) > 0 THEN
        INSERT INTO bus_routes(route_id, bus_id)
        SELECT
            new_route_id,
            (bus->>'bus_id')::UUID
        FROM jsonb_array_elements(p_buses) AS bus;
    END IF;

    IF p_schedules IS NOT NULL AND jsonb_array_length(p_schedules) > 0 THEN
        INSERT INTO bus_stop_times(id, route_id, bus_id, stop_id, scheduled_time)
        SELECT
            COALESCE((s->>'id')::UUID, gen_random_uuid()),
            new_route_id,
            (s->>'bus_id')::UUID,
            (s->>'stop_id')::UUID,
            (s->>'scheduled_time')::TIME
        FROM jsonb_array_elements(p_schedules) AS s;
    END IF;

    RETURN new_route_id;
END;
$$;
