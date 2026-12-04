CREATE OR REPLACE FUNCTION public.admin_update_order_status(_order_id uuid, _status customer_order_status, _set_reason boolean, _reason text, _actor text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _cur public.customer_orders;
  _reason_final text;
BEGIN
  SELECT * INTO _cur FROM public.customer_orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('kind','not_found');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.customer_order_status_events WHERE order_id = _cur.id) THEN
    INSERT INTO public.customer_order_status_events(order_id, status, changed_at, changed_by)
    VALUES (_cur.id, _cur.status, _cur.updated_at, _cur.status_updated_by);
  END IF;
  _reason_final := CASE WHEN _set_reason THEN NULLIF(trim(COALESCE(_reason,'')), '') ELSE _cur.rejection_reason END;
  IF _cur.status <> _status OR _reason_final IS DISTINCT FROM _cur.rejection_reason THEN
    UPDATE public.customer_orders
    SET status = _status,
        rejection_reason = _reason_final,
        updated_at = now(),
        status_updated_by = _actor
    WHERE id = _cur.id;
    IF _cur.status <> _status THEN
      INSERT INTO public.customer_order_status_events(order_id, status, changed_at, changed_by)
      VALUES (_cur.id, _status, now(), _actor);
    END IF;
  END IF;
  RETURN jsonb_build_object(
    'kind','updated',
    'status_changed', _cur.status <> _status,
    'to_accepted', _cur.status <> 'accepted' AND _status = 'accepted',
    'to_completed', _cur.status <> 'completed' AND _status = 'completed'
  );
END;
$$;
REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid,public.customer_order_status,boolean,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid,public.customer_order_status,boolean,text,text) TO service_role;