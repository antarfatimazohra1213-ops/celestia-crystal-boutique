CREATE TABLE public.wallet_top_ups(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid NOT NULL REFERENCES public.wallet_accounts(id) ON DELETE RESTRICT, clerk_user_id varchar(255) NOT NULL, request_reference varchar(40) NOT NULL DEFAULT ('CS-' || upper(replace(gen_random_uuid()::text,'-',''))) UNIQUE, amount_dzd numeric(14,0) NOT NULL CHECK(amount_dzd>0), credited_amount_dzd numeric(14,0) CHECK(credited_amount_dzd IS NULL OR credited_amount_dzd>0), method public.wallet_payment_method NOT NULL, payment_reference varchar(120), status public.wallet_top_up_status NOT NULL DEFAULT 'pending', proof_data bytea, proof_mime_type varchar(40), proof_sha256 varchar(64) UNIQUE, created_at timestamptz NOT NULL DEFAULT now(), submitted_at timestamptz, reviewed_at timestamptz, reviewed_by varchar(255), admin_note varchar(500), UNIQUE(method,payment_reference), CHECK(credited_amount_dzd IS NULL OR status='approved'), CHECK((proof_data IS NULL AND proof_mime_type IS NULL AND proof_sha256 IS NULL) OR (proof_data IS NOT NULL AND proof_mime_type IS NOT NULL AND proof_sha256 IS NOT NULL)));
GRANT ALL ON public.wallet_top_ups TO service_role;
ALTER TABLE public.wallet_top_ups ENABLE ROW LEVEL SECURITY;
CREATE INDEX wallet_top_ups_wallet_created_idx ON public.wallet_top_ups(wallet_id,created_at);
CREATE INDEX wallet_top_ups_status_created_idx ON public.wallet_top_ups(status,created_at);
CREATE TABLE public.wallet_transactions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid NOT NULL REFERENCES public.wallet_accounts(id) ON DELETE RESTRICT, clerk_user_id varchar(255) NOT NULL, kind public.wallet_transaction_kind NOT NULL, direction public.wallet_transaction_direction NOT NULL, amount_dzd numeric(14,0) NOT NULL CHECK(amount_dzd>0), balance_after_dzd numeric(14,0) NOT NULL CHECK(balance_after_dzd>=0), reference_type varchar(32) NOT NULL, reference_id uuid NOT NULL, reference_label varchar(120), payment_method public.wallet_payment_method, idempotency_key varchar(180) NOT NULL UNIQUE, actor_clerk_user_id varchar(255), memo varchar(500), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.wallet_transactions TO service_role;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
CREATE INDEX wallet_transactions_wallet_created_idx ON public.wallet_transactions(wallet_id,created_at);
CREATE INDEX wallet_transactions_user_created_idx ON public.wallet_transactions(clerk_user_id,created_at);
CREATE TABLE public.legacy_user_identities(original_user_id text PRIMARY KEY, verified_email text NOT NULL UNIQUE CHECK(verified_email=lower(trim(verified_email))), profile_fields jsonb NOT NULL DEFAULT '{}', original_memberships jsonb NOT NULL DEFAULT '[]', auth_user_id uuid UNIQUE, linked_at timestamptz, imported_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.legacy_user_identities TO service_role;
ALTER TABLE public.legacy_user_identities ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.link_verified_legacy_identity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL THEN
  UPDATE public.legacy_user_identities SET auth_user_id=NEW.id, linked_at=now() WHERE verified_email=lower(trim(NEW.email)) AND (auth_user_id IS NULL OR auth_user_id=NEW.id);
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.link_verified_legacy_identity() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER link_verified_legacy_user AFTER INSERT OR UPDATE OF email_confirmed_at,email ON auth.users FOR EACH ROW EXECUTE FUNCTION public.link_verified_legacy_identity();