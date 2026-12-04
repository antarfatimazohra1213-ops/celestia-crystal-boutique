CREATE OR REPLACE FUNCTION public.create_customer_order(_order jsonb, _max_per_hour integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _client text := _order->>'client_hash';
  _count integer;
  _row public.customer_orders;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(_client)::bigint);
  SELECT count(*) INTO _count FROM public.customer_orders
    WHERE client_hash = _client AND created_at >= now() - interval '1 hour';
  IF _count >= _max_per_hour THEN
    RETURN jsonb_build_object('limited', true);
  END IF;
  INSERT INTO public.customer_orders(reference, customer_name, customer_phone, customer_email, customer_language,
    items, known_subtotal_dzd, requested_total_dzd, unpriced_count, payment_method, payment_time, note,
    tracking_token_hash, client_hash)
  VALUES (_order->>'reference', _order->>'customer_name', _order->>'customer_phone', NULLIF(_order->>'customer_email',''),
    COALESCE(_order->>'customer_language','en'), _order->'items', (_order->>'known_subtotal_dzd')::integer,
    (_order->>'requested_total_dzd')::integer, (_order->>'unpriced_count')::integer,
    (_order->>'payment_method')::public.customer_order_payment_method, _order->>'payment_time', NULLIF(_order->>'note',''),
    _order->>'tracking_token_hash', _client)
  RETURNING * INTO _row;
  INSERT INTO public.customer_order_status_events(order_id, status, changed_at) VALUES (_row.id, 'pending', _row.created_at);
  INSERT INTO public.customer_order_notifications(order_id, kind, created_at) VALUES (_row.id, 'new_order', _row.created_at);
  RETURN jsonb_build_object('limited', false, 'id', _row.id, 'reference', _row.reference, 'status', _row.status);
END;
$$;
REVOKE ALL ON FUNCTION public.create_customer_order(jsonb, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_customer_order(jsonb, integer) TO service_role;