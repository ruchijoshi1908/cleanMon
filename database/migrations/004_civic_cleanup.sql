-- CleanMon GO - Phase 4 Civic Intelligence & Cleanup Verification Migration (Non-destructive)
-- Apply via Supabase SQL Editor. Preserves all existing Phase 1-3 tables and data.

-- 1. Extend hotspots for ward reference and restoration timestamp
ALTER TABLE public.hotspots
    ADD COLUMN IF NOT EXISTS ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS restored_at TIMESTAMPTZ;

-- 2. Extend complaints for ward reference, copy-ready text, and user-reported submission reference
ALTER TABLE public.complaints
    ADD COLUMN IF NOT EXISTS ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS submission_reference TEXT;

-- 3. Extend cleanup_verifications for scene similarity, waste reduction, and confidence breakdown
ALTER TABLE public.cleanup_verifications
    ADD COLUMN IF NOT EXISTS scene_similarity_score NUMERIC(5,2) CHECK (scene_similarity_score >= 0 AND scene_similarity_score <= 100),
    ADD COLUMN IF NOT EXISTS visible_reduction_percent NUMERIC(6,2),
    ADD COLUMN IF NOT EXISTS confidence_score NUMERIC(5,2) CHECK (confidence_score >= 0 AND confidence_score <= 100),
    ADD COLUMN IF NOT EXISTS analysis_metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 4. Independent cleanup confirmations table (prevents self-approval & duplicate approval)
CREATE TABLE IF NOT EXISTS public.cleanup_confirmations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    verification_id UUID NOT NULL REFERENCES public.cleanup_verifications(id) ON DELETE CASCADE,
    validator_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cleanup_confirmations_validator UNIQUE (verification_id, validator_id)
);

ALTER TABLE public.cleanup_confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read cleanup confirmations" ON public.cleanup_confirmations FOR SELECT USING (true);

-- 5. PostGIS point-in-polygon ward lookup function
CREATE OR REPLACE FUNCTION public.find_ward_by_point(
    p_latitude DOUBLE PRECISION,
    p_longitude DOUBLE PRECISION
)
RETURNS TABLE(ward_id UUID, ward_code TEXT, ward_name TEXT, jurisdiction TEXT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
    SELECT w.id, w.ward_code, w.name, w.jurisdiction
    FROM public.wards w
    WHERE w.boundary IS NOT NULL
      AND extensions.ST_Covers(
          w.boundary,
          extensions.ST_SetSRID(extensions.ST_MakePoint(p_longitude, p_latitude), 4326)::extensions.GEOGRAPHY
      )
    LIMIT 5;
$$;

REVOKE ALL ON FUNCTION public.find_ward_by_point(DOUBLE PRECISION, DOUBLE PRECISION) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_ward_by_point(DOUBLE PRECISION, DOUBLE PRECISION) TO service_role;
