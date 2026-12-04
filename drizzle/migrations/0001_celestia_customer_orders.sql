CREATE TABLE public.customer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference varchar(24) NOT NULL UNIQUE,
  customer_name varchar(80) NOT NULL,
  customer_phone varchar(24) NOT NULL,
  customer_email varchar(254),
  customer_language varchar(2) NOT NULL DEFAULT 'en' CHECK (customer_language IN ('en','ar')),
  items jsonb NOT NULL,
  known_subtotal_dzd integer NOT NULL DEFAULT 0 CHECK (known_subtotal_dzd >= 0),
  requested_total_dzd integer CHECK (requested_total_dzd IS NULL OR requested_total_dzd >= 0),
  unpriced_count integer NOT NULL DEFAULT 0 CHECK (unpriced_count >= 0),
  note text,
  rejection_reason text,
  status public.customer_order_status NOT NULL DEFAULT 'pending',
  payment_method public.customer_order_payment_method,
  payment_time varchar(5) CHECK (payment_time IS NULL OR payment_time ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'),
  acceptance_email_status public.customer_order_completion_email_status NOT NULL DEFAULT 'not_started',
  acceptance_email_attempts integer NOT NULL DEFAULT 0 CHECK (acceptance_email_attempts >= 0),
  acceptance_email_attempted_at timestamptz,
  acceptance_email_sent_at timestamptz,
  acceptance_email_last_error varchar(500),
  completion_email_status public.customer_order_completion_email_status NOT NULL DEFAULT 'not_started',
  completion_email_attempts integer NOT NULL DEFAULT 0 CHECK (completion_email_attempts >= 0),
  completion_email_attempted_at timestamptz,
  completion_email_sent_at timestamptz,
  completion_email_last_error varchar(500),
  tracking_token_hash varchar(64) NOT NULL UNIQUE,
  client_hash varchar(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  status_updated_by varchar(255)
);
CREATE INDEX customer_orders_status_created_idx ON public.customer_orders(status, created_at);
CREATE INDEX customer_orders_client_created_idx ON public.customer_orders(client_hash, created_at);
GRANT ALL ON public.customer_orders TO service_role;
ALTER TABLE public.customer_orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_status_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  status public.customer_order_status NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  changed_by varchar(255)
);
CREATE INDEX customer_order_status_events_order_changed_idx ON public.customer_order_status_events(order_id, changed_at);
GRANT ALL ON public.customer_order_status_events TO service_role;
ALTER TABLE public.customer_order_status_events ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  object_path varchar(512) NOT NULL UNIQUE,
  file_name varchar(255) NOT NULL,
  content_type varchar(100) NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  uploaded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_order_proofs_uploaded_idx ON public.customer_order_proofs(uploaded_at);
GRANT ALL ON public.customer_order_proofs TO service_role;
ALTER TABLE public.customer_order_proofs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  kind varchar(24) NOT NULL DEFAULT 'new_order' CHECK (kind = 'new_order'),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, kind)
);
CREATE INDEX customer_order_notifications_created_idx ON public.customer_order_notifications(created_at);
CREATE INDEX customer_order_notifications_unread_idx ON public.customer_order_notifications(read_at);
GRANT ALL ON public.customer_order_notifications TO service_role;
ALTER TABLE public.customer_order_notifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_payment_settings (
  method public.customer_order_payment_method PRIMARY KEY,
  account_details text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  updated_by varchar(255),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.customer_order_payment_settings TO service_role;
ALTER TABLE public.customer_order_payment_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.customer_order_payment_settings(method, account_details, instructions) VALUES
  ('baridimob', '00799999004286915497', ''),
  ('ccp', '', ''),
  ('binance', '1179610083', 'Use the provided Binance ID. Confirm the asset and network before sending.');