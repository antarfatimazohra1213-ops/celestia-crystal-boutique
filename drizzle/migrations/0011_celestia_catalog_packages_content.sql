CREATE TABLE public.catalog_packages (
  id varchar(80) PRIMARY KEY,
  game_slug varchar(80) NOT NULL REFERENCES public.catalog_games(slug) ON DELETE CASCADE ON UPDATE CASCADE,
  amount integer CHECK (amount IS NULL OR amount > 0),
  name_en varchar(120),
  name_ar varchar(120),
  price_dzd integer CHECK (price_dzd IS NULL OR price_dzd > 0),
  available boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (amount IS NOT NULL OR (name_en IS NOT NULL AND name_en <> ''))
);
CREATE INDEX catalog_packages_game_idx ON public.catalog_packages(game_slug, position);
GRANT ALL ON public.catalog_packages TO service_role;
ALTER TABLE public.catalog_packages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.catalog_discounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id varchar(80) NOT NULL REFERENCES public.catalog_packages(id) ON DELETE CASCADE ON UPDATE CASCADE,
  sale_price_dzd integer NOT NULL CHECK (sale_price_dzd > 0),
  title_en varchar(120) NOT NULL,
  title_ar varchar(120) NOT NULL DEFAULT '',
  detail_en varchar(300) NOT NULL DEFAULT '',
  detail_ar varchar(300) NOT NULL DEFAULT '',
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);
CREATE INDEX catalog_discounts_package_idx ON public.catalog_discounts(package_id);
GRANT ALL ON public.catalog_discounts TO service_role;
ALTER TABLE public.catalog_discounts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_content (
  key varchar(60) PRIMARY KEY,
  value_en text NOT NULL DEFAULT '',
  value_ar text NOT NULL DEFAULT '',
  visible boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
INSERT INTO public.site_content (key) VALUES
  ('hero.badge'), ('hero.title'), ('hero.body'), ('home.statement'),
  ('section.banners'), ('section.featured'), ('section.popular'), ('section.offers'),
  ('section.reviews'), ('section.categories'), ('section.faq'), ('section.statement')
ON CONFLICT (key) DO NOTHING;