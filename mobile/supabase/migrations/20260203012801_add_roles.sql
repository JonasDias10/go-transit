CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

INSERT INTO public.roles (name, description)
VALUES
  ('ADMIN', 'Administrator with full access'),
  ('USER', 'Standard user with limited access'),
  ('DRIVER', 'Driver with specific permissions');

CREATE TABLE public.user_roles (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.has_role(_role TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SET search_path = public
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = (SELECT auth.uid())  
      AND r.name = _role
  );
$$;

CREATE POLICY "Admins or users can read own roles"
ON public.roles
FOR SELECT
TO authenticated
USING (
  public.has_role('ADMIN')
  OR EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.role_id = roles.id
      AND ur.user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users or admins can read user_roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR public.has_role('ADMIN')
);

CREATE POLICY "Admins insert user roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins update user roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (public.has_role('ADMIN'))
WITH CHECK (public.has_role('ADMIN'));

CREATE POLICY "Admins delete user roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (public.has_role('ADMIN'));

CREATE FUNCTION public.assign_default_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role_id)
  SELECT NEW.id, r.id
  FROM public.roles r
  WHERE r.name = 'USER';

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_user_created_assign_role
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE PROCEDURE public.assign_default_role();
