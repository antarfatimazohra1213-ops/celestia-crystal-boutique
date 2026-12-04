CREATE TABLE public.store_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name varchar(80) NOT NULL DEFAULT 'Celestia Store',
  currency varchar(8) NOT NULL DEFAULT 'DZD',
  exchange_rates jsonb NOT NULL DEFAULT '{}'::jsonb,
  whatsapp_number varchar(20) NOT NULL DEFAULT '',
  whatsapp_display varchar(40) NOT NULL DEFAULT '',
  instagram_url text,
  facebook_url text,
  messenger_url text,
  contact_email varchar(254),
  max_qty integer NOT NULL DEFAULT 10 CHECK (max_qty BETWEEN 1 AND 99),
  catalog_seeded_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by varchar(80)
);
GRANT ALL ON public.store_settings TO service_role;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.store_settings (id, whatsapp_number, whatsapp_display, instagram_url, facebook_url, messenger_url, contact_email)
VALUES (1, '213652069902', '0652 06 99 02', 'https://www.instagram.com/_celestia_crystals?lqvp=cWR4ODlyM25kd2xr', 'https://www.facebook.com/profile.php?id=61596682757767', 'https://m.me/61596682757767', 'antar.fatima.zohra1213@gmail.com')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE public.catalog_games (
  slug varchar(80) PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name varchar(120) NOT NULL,
  name_ar varchar(120) NOT NULL DEFAULT '',
  category varchar(30) NOT NULL DEFAULT 'action',
  image text NOT NULL DEFAULT '',
  currency_en varchar(60) NOT NULL DEFAULT '',
  currency_ar varchar(60) NOT NULL DEFAULT '',
  tagline_en varchar(300) NOT NULL DEFAULT '',
  tagline_ar varchar(300) NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  popular boolean NOT NULL DEFAULT false,
  available boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.catalog_games TO service_role;
ALTER TABLE public.catalog_games ENABLE ROW LEVEL SECURITY;