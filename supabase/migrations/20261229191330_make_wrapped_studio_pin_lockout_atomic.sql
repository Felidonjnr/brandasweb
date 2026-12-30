CREATE OR REPLACE FUNCTION public.record_brandas_wrapped_pin_attempt(
  p_ip_hash text,
  p_pin_valid boolean,
  p_max_attempts integer,
  p_window_seconds integer
)
RETURNS TABLE(ok boolean, limited boolean)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_attempt_count integer;
  v_window_started_at timestamptz;
  v_blocked_until timestamptz;
BEGIN
  IF p_ip_hash !~ '^[a-f0-9]{64}$'
    OR p_max_attempts < 1 OR p_max_attempts > 20
    OR p_window_seconds < 1 OR p_window_seconds > 3600 THEN
    RETURN QUERY SELECT false, true;
    RETURN;
  END IF;

  INSERT INTO public.brandas_wrapped_auth_attempts (
    ip_hash, attempt_count, window_started_at, updated_at
  )
  VALUES (p_ip_hash, 0, now(), now())
  ON CONFLICT (ip_hash) DO NOTHING;

  SELECT attempt_count, window_started_at, blocked_until
    INTO v_attempt_count, v_window_started_at, v_blocked_until
    FROM public.brandas_wrapped_auth_attempts
    WHERE ip_hash = p_ip_hash
    FOR UPDATE;

  IF v_blocked_until IS NOT NULL AND v_blocked_until > now() THEN
    RETURN QUERY SELECT false, true;
    RETURN;
  END IF;

  IF p_pin_valid THEN
    DELETE FROM public.brandas_wrapped_auth_attempts WHERE ip_hash = p_ip_hash;
    RETURN QUERY SELECT true, false;
    RETURN;
  END IF;

  IF v_window_started_at <= now() - make_interval(secs => p_window_seconds) THEN
    v_attempt_count := 1;
    UPDATE public.brandas_wrapped_auth_attempts
      SET attempt_count = v_attempt_count,
          window_started_at = now(),
          blocked_until = CASE
            WHEN v_attempt_count >= p_max_attempts
            THEN now() + make_interval(secs => p_window_seconds)
            ELSE NULL
          END,
          updated_at = now()
      WHERE ip_hash = p_ip_hash;
  ELSE
    v_attempt_count := COALESCE(v_attempt_count, 0) + 1;
    UPDATE public.brandas_wrapped_auth_attempts
      SET attempt_count = v_attempt_count,
          blocked_until = CASE
            WHEN v_attempt_count >= p_max_attempts
            THEN now() + make_interval(secs => p_window_seconds)
            ELSE NULL
          END,
          updated_at = now()
      WHERE ip_hash = p_ip_hash;
  END IF;

  RETURN QUERY SELECT false, v_attempt_count >= p_max_attempts;
END;
$$;

REVOKE ALL ON FUNCTION public.record_brandas_wrapped_pin_attempt(text, boolean, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_brandas_wrapped_pin_attempt(text, boolean, integer, integer)
  TO service_role;
