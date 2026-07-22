WITH base AS (
    SELECT -11.305337::double precision AS lat, -41.852945::double precision AS lng
)
INSERT INTO public.stops (id, name, latitude, longitude)
SELECT gen_random_uuid(),
       'Parada ' || t.n,
       lat + (random() * 0.008 - 0.004),
       lng + (random() * 0.008 - 0.004)
FROM base,
     generate_series(1,30) t(n);

INSERT INTO public.buses (id, name, seats, license_plate, current_latitude, current_longitude)
VALUES
(gen_random_uuid(), 'Ônibus Azul', 40, 'BUS-001', -11.305337, -41.852945),
(gen_random_uuid(), 'Ônibus Vermelho', 35, 'BUS-002', -11.306337, -41.853145),
(gen_random_uuid(), 'Ônibus Verde', 45, 'BUS-003', -11.304837, -41.852745),
(gen_random_uuid(), 'Ônibus Amarelo', 50, 'BUS-004', -11.305737, -41.853545),
(gen_random_uuid(), 'Ônibus Laranja', 30, 'BUS-005', -11.306237, -41.854145),
(gen_random_uuid(), 'Ônibus Roxo', 40, 'BUS-006', -11.304537, -41.851945),
(gen_random_uuid(), 'Ônibus Branco', 35, 'BUS-007', -11.305937, -41.852145),
(gen_random_uuid(), 'Ônibus Cinza', 50, 'BUS-008', -11.306537, -41.853545),
(gen_random_uuid(), 'Ônibus Rosa', 40, 'BUS-009', -11.304837, -41.854345),
(gen_random_uuid(), 'Ônibus Marrom', 45, 'BUS-010', -11.305237, -41.851745),
(gen_random_uuid(), 'Ônibus Prata', 40, 'BUS-011', -11.306137, -41.852345),
(gen_random_uuid(), 'Ônibus Dourado', 30, 'BUS-012', -11.304637, -41.853145),
(gen_random_uuid(), 'Ônibus Azul Marinho', 35, 'BUS-013', -11.305437, -41.854045),
(gen_random_uuid(), 'Ônibus Verde Limão', 50, 'BUS-014', -11.306337, -41.851945),
(gen_random_uuid(), 'Ônibus Violeta', 40, 'BUS-015', -11.304937, -41.852545),
(gen_random_uuid(), 'Ônibus Laranja Claro', 45, 'BUS-016', -11.305537, -41.853145),
(gen_random_uuid(), 'Ônibus Azul Claro', 40, 'BUS-017', -11.306237, -41.852745),
(gen_random_uuid(), 'Ônibus Vermelho Escuro', 50, 'BUS-018', -11.304837, -41.853545),
(gen_random_uuid(), 'Ônibus Preto', 35, 'BUS-019', -11.305337, -41.851945),
(gen_random_uuid(), 'Ônibus Turquesa', 40, 'BUS-020', -11.306437, -41.854145),
(gen_random_uuid(), 'Ônibus Salmão', 45, 'BUS-021', -11.304537, -41.852745),
(gen_random_uuid(), 'Ônibus Bordô', 50, 'BUS-022', -11.305737, -41.854545),
(gen_random_uuid(), 'Ônibus Creme', 35, 'BUS-023', -11.306137, -41.853045),
(gen_random_uuid(), 'Ônibus Laranja Escuro', 40, 'BUS-024', -11.304837, -41.851545),
(gen_random_uuid(), 'Ônibus Azul Royal', 45, 'BUS-025', -11.305237, -41.853745),
(gen_random_uuid(), 'Ônibus Verde Escuro', 40, 'BUS-026', -11.306337, -41.852545),
(gen_random_uuid(), 'Ônibus Amarelo Ouro', 50, 'BUS-027', -11.304937, -41.854145),
(gen_random_uuid(), 'Ônibus Rosa Claro', 35, 'BUS-028', -11.305437, -41.852845),
(gen_random_uuid(), 'Ônibus Cinza Escuro', 40, 'BUS-029', -11.306237, -41.851745),
(gen_random_uuid(), 'Ônibus Lilás', 45, 'BUS-030', -11.304837, -41.853245);

INSERT INTO public.routes (id, name)
SELECT gen_random_uuid(), 'Rota ' || t.n
FROM generate_series(1,30) t(n);

INSERT INTO public.bus_routes (bus_id, route_id)
SELECT b.id, r.id
FROM public.buses b
JOIN LATERAL (
    SELECT id
    FROM public.routes
    ORDER BY random()
    LIMIT 1
) r ON true;

INSERT INTO public.route_stops (route_id, stop_id, order_in_route)
SELECT r.id, s.id, row_number() OVER (PARTITION BY r.id ORDER BY random())
FROM public.routes r
JOIN public.stops s ON true
WHERE random() < 0.3;

INSERT INTO public.bus_stop_times (bus_id, route_id, stop_id, scheduled_time)
SELECT b.id, br.route_id, rs.stop_id,
       make_time((8 + floor(random()*10))::int, (floor(random()*60))::int, 0)
FROM public.buses b
JOIN public.bus_routes br ON br.bus_id = b.id
JOIN public.route_stops rs ON rs.route_id = br.route_id;
