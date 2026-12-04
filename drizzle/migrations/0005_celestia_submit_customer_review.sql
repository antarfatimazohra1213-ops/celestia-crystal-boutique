CREATE OR REPLACE FUNCTION public.submit_customer_review(_review jsonb, _max_per_hour integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _client text := _review->>'client_hash';
  _count integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(_client)::bigint);
  SELECT count(*) INTO _count FROM public.customer_reviews WHERE client_hash = _client AND created_at >= now() - interval '1 hour';
  IF _count >= _max_per_hour THEN RETURN 'rate_limited'; END IF;
  INSERT INTO public.customer_reviews(rating, comment, name, order_reference, client_hash, duplicate_hash, status)
  VALUES ((_review->>'rating')::integer, _review->>'comment', NULLIF(_review->>'name',''), NULLIF(_review->>'order_reference',''),
    _client, _review->>'duplicate_hash', 'pending');
  RETURN 'created';
EXCEPTION WHEN unique_violation THEN
  RETURN 'duplicate';
END;
$$;
REVOKE ALL ON FUNCTION public.submit_customer_review(jsonb, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.grant_store_admin_on_verified_email() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_customer_review(jsonb, integer) TO service_role;