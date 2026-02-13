WITH base AS (
    SELECT -11.305337::double precision AS lat, -41.852945::double precision AS lng
)
INSERT INTO public.stops (id, name, latitude, longitude)
SELECT uuid_generate_v4(),
       'Parada ' || t.n,
       lat + (random() * 0.008 - 0.004),
       lng + (random() * 0.008 - 0.004)
FROM base,
     generate_series(1,30) t(n);

INSERT INTO public.buses (id, name, seats, license_plate, current_latitude, current_longitude)
VALUES
(uuid_generate_v4(), 'Ônibus Azul', 40, 'BUS-001', -11.305337, -41.852945),
(uuid_generate_v4(), 'Ônibus Vermelho', 35, 'BUS-002', -11.306337, -41.853145),
(uuid_generate_v4(), 'Ônibus Verde', 45, 'BUS-003', -11.304837, -41.852745),
(uuid_generate_v4(), 'Ônibus Amarelo', 50, 'BUS-004', -11.305737, -41.853545),
(uuid_generate_v4(), 'Ônibus Laranja', 30, 'BUS-005', -11.306237, -41.854145),
(uuid_generate_v4(), 'Ônibus Roxo', 40, 'BUS-006', -11.304537, -41.851945),
(uuid_generate_v4(), 'Ônibus Branco', 35, 'BUS-007', -11.305937, -41.852145),
(uuid_generate_v4(), 'Ônibus Cinza', 50, 'BUS-008', -11.306537, -41.853545),
(uuid_generate_v4(), 'Ônibus Rosa', 40, 'BUS-009', -11.304837, -41.854345),
(uuid_generate_v4(), 'Ônibus Marrom', 45, 'BUS-010', -11.305237, -41.851745),
(uuid_generate_v4(), 'Ônibus Prata', 40, 'BUS-011', -11.306137, -41.852345),
(uuid_generate_v4(), 'Ônibus Dourado', 30, 'BUS-012', -11.304637, -41.853145),
(uuid_generate_v4(), 'Ônibus Azul Marinho', 35, 'BUS-013', -11.305437, -41.854045),
(uuid_generate_v4(), 'Ônibus Verde Limão', 50, 'BUS-014', -11.306337, -41.851945),
(uuid_generate_v4(), 'Ônibus Violeta', 40, 'BUS-015', -11.304937, -41.852545),
(uuid_generate_v4(), 'Ônibus Laranja Claro', 45, 'BUS-016', -11.305537, -41.853145),
(uuid_generate_v4(), 'Ônibus Azul Claro', 40, 'BUS-017', -11.306237, -41.852745),
(uuid_generate_v4(), 'Ônibus Vermelho Escuro', 50, 'BUS-018', -11.304837, -41.853545),
(uuid_generate_v4(), 'Ônibus Preto', 35, 'BUS-019', -11.305337, -41.851945),
(uuid_generate_v4(), 'Ônibus Turquesa', 40, 'BUS-020', -11.306437, -41.854145),
(uuid_generate_v4(), 'Ônibus Salmão', 45, 'BUS-021', -11.304537, -41.852745),
(uuid_generate_v4(), 'Ônibus Bordô', 50, 'BUS-022', -11.305737, -41.854545),
(uuid_generate_v4(), 'Ônibus Creme', 35, 'BUS-023', -11.306137, -41.853045),
(uuid_generate_v4(), 'Ônibus Laranja Escuro', 40, 'BUS-024', -11.304837, -41.851545),
(uuid_generate_v4(), 'Ônibus Azul Royal', 45, 'BUS-025', -11.305237, -41.853745),
(uuid_generate_v4(), 'Ônibus Verde Escuro', 40, 'BUS-026', -11.306337, -41.852545),
(uuid_generate_v4(), 'Ônibus Amarelo Ouro', 50, 'BUS-027', -11.304937, -41.854145),
(uuid_generate_v4(), 'Ônibus Rosa Claro', 35, 'BUS-028', -11.305437, -41.852845),
(uuid_generate_v4(), 'Ônibus Cinza Escuro', 40, 'BUS-029', -11.306237, -41.851745),
(uuid_generate_v4(), 'Ônibus Lilás', 45, 'BUS-030', -11.304837, -41.853245);

INSERT INTO public.routes (id, name)
SELECT uuid_generate_v4(), 'Rota ' || t.n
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
