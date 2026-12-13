-- CleanMon GO - Phase 3 Game Engine Migration (Non-destructive)
-- Apply via Supabase SQL Editor. Preserves all existing Phase 1/2 tables and data.

-- 1. Extend evidence table for perceptual hash & coverage
ALTER TABLE public.evidence
    ADD COLUMN IF NOT EXISTS perceptual_hash TEXT,
    ADD COLUMN IF NOT EXISTS coverage_percent NUMERIC(5,2) DEFAULT 0 CHECK (coverage_percent >= 0 AND coverage_percent <= 100);

CREATE INDEX IF NOT EXISTS idx_evidence_phash ON public.evidence (perceptual_hash);

-- 2. Extend hotspots table for confirmation count
ALTER TABLE public.hotspots
    ADD COLUMN IF NOT EXISTS confirmation_count INTEGER NOT NULL DEFAULT 0 CHECK (confirmation_count >= 0);

-- 3. Extend monsters table for severity, coordinates, and capture eligibility
ALTER TABLE public.monsters
    ADD COLUMN IF NOT EXISTS severity NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (severity >= 0 AND severity <= 100),
    ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS capture_eligible BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS remote_report_only BOOLEAN NOT NULL DEFAULT FALSE;

-- One active (non-defeated) monster per hotspot
CREATE UNIQUE INDEX IF NOT EXISTS uq_monsters_one_active_per_hotspot
    ON public.monsters (hotspot_id)
    WHERE is_defeated = FALSE;

-- 4. Independent community confirmations table (prevents self-confirmation & duplicate confirmation)
CREATE TABLE IF NOT EXISTS public.hotspot_confirmations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotspot_id UUID NOT NULL REFERENCES public.hotspots(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    evidence_id UUID NOT NULL REFERENCES public.evidence(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hotspot_confirmations_player UNIQUE (hotspot_id, player_id)
);

ALTER TABLE public.hotspot_confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read hotspot confirmations" ON public.hotspot_confirmations FOR SELECT USING (true);

-- 5. Atomic XP & reward transaction function (service_role only)
CREATE OR REPLACE FUNCTION public.award_xp_atomic(
    p_player_id UUID,
    p_xp_amount INTEGER,
    p_reason TEXT,
    p_idempotency_key TEXT
)
RETURNS TABLE(reward_id UUID, new_xp INTEGER, new_level INTEGER, already_awarded BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_existing_id UUID;
    v_xp INTEGER;
    v_level INTEGER;
BEGIN
    IF p_xp_amount < 0 THEN
        RAISE EXCEPTION 'XP amount cannot be negative';
    END IF;

    SELECT id INTO v_existing_id FROM public.rewards WHERE idempotency_key = p_idempotency_key;
    IF v_existing_id IS NOT NULL THEN
        SELECT xp, level INTO v_xp, v_level FROM public.users WHERE id = p_player_id;
        RETURN QUERY SELECT v_existing_id, COALESCE(v_xp, 0), COALESCE(v_level, 1), TRUE;
        RETURN;
    END IF;

    INSERT INTO public.rewards (player_id, xp_amount, reason, idempotency_key)
    VALUES (p_player_id, p_xp_amount, p_reason, p_idempotency_key)
    RETURNING id INTO v_existing_id;

    UPDATE public.users
    SET xp = xp + p_xp_amount,
        level = 1 + FLOOR((xp + p_xp_amount) / 250.0)::INTEGER,
        updated_at = NOW()
    WHERE id = p_player_id
    RETURNING xp, level INTO v_xp, v_level;

    RETURN QUERY SELECT v_existing_id, COALESCE(v_xp, 0), COALESCE(v_level, 1), FALSE;
END;
$$;

REVOKE ALL ON FUNCTION public.award_xp_atomic(UUID, INTEGER, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.award_xp_atomic(UUID, INTEGER, TEXT, TEXT) TO service_role;
