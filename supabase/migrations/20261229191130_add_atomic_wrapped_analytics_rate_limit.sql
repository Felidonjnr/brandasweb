CREATE TABLE public.brandas_wrapped_event_limits (
  ip_hash text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  event_count integer NOT NULL DEFAULT 0 CHECK (event_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brandas_wrapped_event_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.brandas_wrapped_event_limits FROM anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.brandas_wrapped_event_limits TO service_role;
CREATE INDEX brandas_wrapped_event_limits_updated_idx
  ON public.brandas_wrapped_event_limits (updated_at);

CREATE OR REPLACE FUNCTION public.consume_brandas_wrapped_event_quota(
  p_ip_hash text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_allowed boolean;
BEGIN
  IF p_ip_hash !~ '^[a-f0-9]{64}$'
    OR p_limit < 1 OR p_limit > 1000
    OR p_window_seconds < 1 OR p_window_seconds > 3600 THEN
    RETURN false;
  END IF;

  INSERT INTO public.brandas_wrapped_event_limits (
    ip_hash, window_started_at, event_count, updated_at
  )
  VALUES (p_ip_hash, now(), 1, now())
  ON CONFLICT (ip_hash) DO UPDATE
  SET
    event_count = CASE
      WHEN public.brandas_wrapped_event_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      THEN 1
      ELSE public.brandas_wrapped_event_limits.event_count + 1
    END,
    window_started_at = CASE
      WHEN public.brandas_wrapped_event_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      THEN now()
      ELSE public.brandas_wrapped_event_limits.window_started_at
    END,
    updated_at = now()
  RETURNING event_count <= p_limit INTO v_allowed;

  IF random() < 0.01 THEN
    DELETE FROM public.brandas_wrapped_event_limits
    WHERE updated_at < now() - interval '1 day';
  END IF;

  RETURN COALESCE(v_allowed, false);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_brandas_wrapped_event_quota(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_brandas_wrapped_event_quota(text, integer, integer)
  TO service_role;
