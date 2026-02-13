CREATE OR REPLACE FUNCTION public.get_avg_bus_rating(p_bus_id UUID)
RETURNS NUMERIC
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT AVG(rating)::NUMERIC
  FROM public.bus_reviews
  WHERE bus_id = p_bus_id;
$$;

ALTER TABLE public.bus_reviews
ADD CONSTRAINT unique_user_bus UNIQUE (user_id, bus_id);
