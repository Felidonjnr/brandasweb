-- Keep private story authoring fields out of the public Data API.
-- Real recipient stories are served by /api/public-story using the server-only key.
DROP POLICY IF EXISTS "Public can read published BrandAs Wrapped stories" ON public.brandas_wrapped_stories;
DROP POLICY IF EXISTS "Public can read published BrandAs Wrapped demo stories" ON public.brandas_wrapped_stories;

CREATE POLICY "Public can read published BrandAs Wrapped demo stories"
  ON public.brandas_wrapped_stories
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' AND is_demo = true);

REVOKE ALL PRIVILEGES ON TABLE public.brandas_wrapped_stories FROM anon, authenticated;

GRANT SELECT (slug, status, is_demo, published_data)
  ON TABLE public.brandas_wrapped_stories TO anon, authenticated;
