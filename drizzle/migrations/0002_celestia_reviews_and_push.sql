CREATE TABLE public.customer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  name varchar(80),
  order_reference varchar(80),
  status public.customer_review_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz,
  client_hash varchar(64) NOT NULL,
  duplicate_hash varchar(64) NOT NULL UNIQUE
);
CREATE INDEX customer_reviews_status_created_idx ON public.customer_reviews(status, created_at);
CREATE INDEX customer_reviews_client_created_idx ON public.customer_reviews(client_hash, created_at);
GRANT ALL ON public.customer_reviews TO service_role;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_push_vapid_settings (
  singleton_id integer PRIMARY KEY DEFAULT 1 CHECK (singleton_id = 1),
  public_key varchar(128) NOT NULL,
  encrypted_private_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_push_vapid_settings TO service_role;
ALTER TABLE public.admin_push_vapid_settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id varchar(255) NOT NULL,
  endpoint_hash varchar(64) NOT NULL UNIQUE,
  encrypted_subscription text NOT NULL,
  user_agent varchar(512),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_sent_at timestamptz
);
CREATE INDEX admin_push_subscriptions_admin_user_idx ON public.admin_push_subscriptions(admin_user_id);
GRANT ALL ON public.admin_push_subscriptions TO service_role;
ALTER TABLE public.admin_push_subscriptions ENABLE ROW LEVEL SECURITY;