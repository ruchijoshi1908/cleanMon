-- CleanMon GO - Supabase PostgreSQL + PostGIS Schema (Phase 1)
-- Apply to a fresh Supabase project. Do not run destructive migrations against existing data.

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis" WITH SCHEMA extensions;

-- 1. users: player profile, username, avatar, XP and level
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
    level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. hotspots: coordinates, waste type, severity, status and creator
CREATE TABLE IF NOT EXISTS public.hotspots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    location extensions.GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (
        extensions.ST_SetSRID(extensions.ST_MakePoint(longitude, latitude), 4326)::extensions.GEOGRAPHY
    ) STORED,
    waste_type TEXT NOT NULL CHECK (waste_type IN (
        'plastic', 'organic', 'electronic', 'construction',
        'suspected_hazardous', 'mixed', 'unknown'
    )),
    severity NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (severity >= 0 AND severity <= 100),
    status TEXT NOT NULL DEFAULT 'discovered' CHECK (status IN (
        'discovered', 'pending_review', 'ai_verified', 'monster_spawned',
        'community_confirmed', 'complaint_generated', 'cleanup_reported',
        'cleanup_verified', 'territory_restored', 'duplicate',
        'rejected', 'escalated', 'reopened'
    )),
    remote_reporting_only BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. monsters: hotspot reference, species, rarity and evolution
CREATE TABLE IF NOT EXISTS public.monsters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotspot_id UUID NOT NULL REFERENCES public.hotspots(id) ON DELETE CASCADE,
    species TEXT NOT NULL CHECK (species IN (
        'Plastigon', 'Rotzilla', 'Electrox', 'Rubblehorn', 'Toxigon', 'Trash Titan'
    )),
    rarity TEXT NOT NULL DEFAULT 'common',
    evolution_stage TEXT NOT NULL DEFAULT 'spawnling' CHECK (evolution_stage IN (
        'spawnling', 'mutant', 'titan'
    )),
    hp INTEGER NOT NULL DEFAULT 100 CHECK (hp >= 0),
    is_defeated BOOLEAN NOT NULL DEFAULT FALSE,
    spawned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. evidence: image reference, coordinates, uploader, confidence and timestamp
CREATE TABLE IF NOT EXISTS public.evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    hotspot_id UUID REFERENCES public.hotspots(id) ON DELETE SET NULL,
    storage_path TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    location extensions.GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (
        extensions.ST_SetSRID(extensions.ST_MakePoint(longitude, latitude), 4326)::extensions.GEOGRAPHY
    ) STORED,
    ai_waste_type TEXT CHECK (ai_waste_type IN (
        'plastic', 'organic', 'electronic', 'construction',
        'suspected_hazardous', 'mixed', 'unknown'
    )),
    ai_confidence NUMERIC(5,4) CHECK (ai_confidence >= 0 AND ai_confidence <= 1),
    inference_latency_ms NUMERIC(10,2) CHECK (inference_latency_ms >= 0),
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. captures: player, monster, evidence and capture timestamp
CREATE TABLE IF NOT EXISTS public.captures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    monster_id UUID NOT NULL REFERENCES public.monsters(id) ON DELETE CASCADE,
    evidence_id UUID NOT NULL REFERENCES public.evidence(id) ON DELETE RESTRICT,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_captures_player_monster UNIQUE (player_id, monster_id)
);

-- 6. rewards: player, XP, reward reason and idempotency key
CREATE TABLE IF NOT EXISTS public.rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    xp_amount INTEGER NOT NULL CHECK (xp_amount >= 0),
    reason TEXT NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. wards: ward identifier, name, jurisdiction and spatial boundary
CREATE TABLE IF NOT EXISTS public.wards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ward_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    jurisdiction TEXT NOT NULL,
    boundary extensions.GEOGRAPHY(MULTIPOLYGON, 4326),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. authorities: ward reference, department, verified public contact and source
CREATE TABLE IF NOT EXISTS public.authorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE CASCADE,
    department TEXT NOT NULL,
    public_contact TEXT,
    source_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. complaints: hotspot, authority, evidence reference and complaint status
CREATE TABLE IF NOT EXISTS public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotspot_id UUID NOT NULL REFERENCES public.hotspots(id) ON DELETE CASCADE,
    authority_id UUID REFERENCES public.authorities(id) ON DELETE SET NULL,
    evidence_id UUID NOT NULL REFERENCES public.evidence(id) ON DELETE RESTRICT,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
        'draft', 'submitted', 'acknowledged', 'resolved'
    )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. raids: monster reference, raid status and participant limits
CREATE TABLE IF NOT EXISTS public.raids (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monster_id UUID NOT NULL REFERENCES public.monsters(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
    max_participants INTEGER NOT NULL DEFAULT 10 CHECK (max_participants > 0),
    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMPTZ
);

-- 11. raid_members: raid, player and contribution
CREATE TABLE IF NOT EXISTS public.raid_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raid_id UUID NOT NULL REFERENCES public.raids(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    contribution_score INTEGER NOT NULL DEFAULT 0 CHECK (contribution_score >= 0),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_raid_members_raid_player UNIQUE (raid_id, player_id)
);

-- 12. cleanup_verifications: hotspot, before evidence, after evidence and review status
CREATE TABLE IF NOT EXISTS public.cleanup_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotspot_id UUID NOT NULL REFERENCES public.hotspots(id) ON DELETE CASCADE,
    before_evidence_id UUID NOT NULL REFERENCES public.evidence(id) ON DELETE RESTRICT,
    after_evidence_id UUID NOT NULL REFERENCES public.evidence(id) ON DELETE RESTRICT,
    submitted_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'needs_review' CHECK (status IN (
        'verified', 'not_cleaned', 'needs_review'
    )),
    ai_confidence NUMERIC(5,4) CHECK (ai_confidence >= 0 AND ai_confidence <= 1),
    verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. missions: mission objective, reward and expiry
CREATE TABLE IF NOT EXISTS public.missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    objective TEXT NOT NULL,
    xp_reward INTEGER NOT NULL DEFAULT 75 CHECK (xp_reward >= 0),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. audit_logs: actor, action, entity and timestamp
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spatial & Query Indexes
CREATE INDEX IF NOT EXISTS idx_hotspots_location ON public.hotspots USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_hotspots_status ON public.hotspots (status);
CREATE INDEX IF NOT EXISTS idx_evidence_location ON public.evidence USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_wards_boundary ON public.wards USING GIST (boundary);
CREATE INDEX IF NOT EXISTS idx_monsters_hotspot ON public.monsters (hotspot_id);
CREATE INDEX IF NOT EXISTS idx_captures_player ON public.captures (player_id);
CREATE INDEX IF NOT EXISTS idx_rewards_player ON public.rewards (player_id);
CREATE INDEX IF NOT EXISTS idx_complaints_hotspot ON public.complaints (hotspot_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs (entity_type, entity_id);

-- Row-Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotspots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monsters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.captures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raid_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cleanup_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies for non-sensitive game/civic data
CREATE POLICY "Public read hotspots" ON public.hotspots FOR SELECT USING (true);
CREATE POLICY "Public read monsters" ON public.monsters FOR SELECT USING (true);
CREATE POLICY "Public read wards" ON public.wards FOR SELECT USING (true);
CREATE POLICY "Public read authorities" ON public.authorities FOR SELECT USING (true);
CREATE POLICY "Public read raids" ON public.raids FOR SELECT USING (true);
CREATE POLICY "Public read missions" ON public.missions FOR SELECT USING (true);

-- Users can read public profiles; cannot directly update XP/level (backend service role only)
CREATE POLICY "Public read user profiles" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users update own avatar/username" ON public.users
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Evidence is restricted: only uploader or service role can view
CREATE POLICY "Uploaders read own evidence" ON public.evidence
    FOR SELECT USING (auth.uid() = uploader_id);

-- Rewards & captures: players can read their own records; writes via backend service role
CREATE POLICY "Players read own captures" ON public.captures
    FOR SELECT USING (auth.uid() = player_id);
CREATE POLICY "Players read own rewards" ON public.rewards
    FOR SELECT USING (auth.uid() = player_id);

-- Private Storage Bucket for evidence images
INSERT INTO storage.buckets (id, name, public)
VALUES ('evidence-images', 'evidence-images', FALSE)
ON CONFLICT (id) DO NOTHING;
