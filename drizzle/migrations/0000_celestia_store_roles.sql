CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE TABLE public.store_admin_emails (
  email text PRIMARY KEY CHECK (email = lower(trim(email)))
);
GRANT ALL ON public.store_admin_emails TO service_role;
ALTER TABLE public.store_admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.store_admin_emails(email) VALUES
  ('antar.fatima.zohra1213@gmail.com'), ('celestia.crystals00@gmail.com');

CREATE OR REPLACE FUNCTION public.grant_store_admin_on_verified_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.store_admin_emails WHERE email = lower(trim(NEW.email))) THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_store_admin
AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.grant_store_admin_on_verified_email();

CREATE TYPE public.customer_order_status AS ENUM ('pending','accepted','rejected','processing','completed');
CREATE TYPE public.customer_order_payment_method AS ENUM ('baridimob','ccp','binance');
CREATE TYPE public.customer_order_completion_email_status AS ENUM ('not_started','not_configured','sending','sent','failed','skipped');
CREATE TYPE public.customer_review_status AS ENUM ('pending','approved','rejected');