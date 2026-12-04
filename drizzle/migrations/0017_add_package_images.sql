ALTER TABLE public.catalog_packages ADD COLUMN image_path text;

COMMENT ON COLUMN public.catalog_packages.image_path IS 'Optional package-specific object path in store-media; separate from catalog_games.image.';