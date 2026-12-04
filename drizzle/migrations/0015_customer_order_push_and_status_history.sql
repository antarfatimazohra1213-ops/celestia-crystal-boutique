CREATE TABLE public.customer_order_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  endpoint_hash varchar(64) NOT NULL,
  encrypted_subscription text NOT NULL,
  user_agent varchar(512),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_sent_at timestamptz,
  UNIQUE (order_id, endpoint_hash)
);
CREATE INDEX customer_order_push_endpoint_idx ON public.customer_order_push_subscriptions(endpoint_hash);
GRANT ALL ON public.customer_order_push_subscriptions TO service_role;
ALTER TABLE public.customer_order_push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.notify_customer_status_event() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.customer_status_notifications(order_id,status_event_id,status,created_at,rejection_reason)
  SELECT NEW.order_id,NEW.id,NEW.status,NEW.changed_at,CASE WHEN NEW.status='rejected' THEN o.rejection_reason ELSE NULL END
  FROM public.customer_orders o WHERE o.id=NEW.order_id
  ON CONFLICT(status_event_id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_customer_status_event() FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.admin_update_order_status(_order_id uuid, _status customer_order_status, _set_reason boolean, _reason text, _actor text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _cur public.customer_orders;
  _reason_final text;
BEGIN
  SELECT * INTO _cur FROM public.customer_orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('kind','not_found'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.customer_order_status_events WHERE order_id = _cur.id) THEN
    INSERT INTO public.customer_order_status_events(order_id, status, changed_at, changed_by)
    VALUES (_cur.id, _cur.status, _cur.updated_at, _cur.status_updated_by);
  END IF;
  _reason_final := CASE WHEN _set_reason THEN NULLIF(trim(COALESCE(_reason,'')), '') ELSE _cur.rejection_reason END;
  IF _cur.status <> _status OR _reason_final IS DISTINCT FROM _cur.rejection_reason THEN
    UPDATE public.customer_orders SET status = _status桢 = _status WHERE id = _cur.id;
  END IF;
  RETURN jsonb_build_object('kind','updated');
END;
$$;