ALTER TABLE public.profiles
ADD COLUMN driver_license VARCHAR(30);

CREATE OR REPLACE FUNCTION public.set_user_roles(
  p_user_id UUID,
  p_roles TEXT[]
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role_ids UUID[];
BEGIN
  IF NOT public.has_role('ADMIN') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_roles IS NULL OR array_length(p_roles, 1) IS NULL THEN
    RAISE EXCEPTION 'Roles array cannot be empty';
  END IF;

  SELECT array_agg(r.id)
  INTO v_role_ids
  FROM public.roles r
  WHERE r.name = ANY(p_roles);

  IF v_role_ids IS NULL OR array_length(v_role_ids, 1) <> array_length(p_roles, 1) THEN
    RAISE EXCEPTION 'One or more roles do not exist';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = p_user_id;

  INSERT INTO public.user_roles (user_id, role_id)
  SELECT p_user_id, unnest(v_role_ids);
END;
$$;
