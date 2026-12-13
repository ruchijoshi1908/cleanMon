-- CleanMon GO - Synthetic Demonstration Seed Data (Phase 1)
-- WARNING: Synthetic demonstration data ONLY.
-- Do not treat as real municipal contacts, boundaries, or live AI verification results.

-- Sample synthetic ward (no real boundary polygon)
INSERT INTO public.wards (id, ward_code, name, jurisdiction)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'DEMO-WARD-01',
    'Demo Ward 01 (Synthetic)',
    'Demo Municipal Corporation'
)
ON CONFLICT (ward_code) DO NOTHING;

-- Sample synthetic authority (placeholder contact)
INSERT INTO public.authorities (id, ward_id, department, public_contact, source_url)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    '11111111-1111-1111-1111-111111111111',
    'Solid Waste Management (Demo)',
    'demo-sanitation@example.invalid',
    'https://example.invalid/demo-ward-01'
)
ON CONFLICT (id) DO NOTHING;

-- Sample synthetic hotspot
INSERT INTO public.hotspots (id, latitude, longitude, waste_type, severity, status)
VALUES (
    '33333333-3333-3333-3333-333333333333',
    12.9716,
    77.5946,
    'plastic',
    45.00,
    'monster_spawned'
)
ON CONFLICT (id) DO NOTHING;

-- Sample synthetic monster
INSERT INTO public.monsters (id, hotspot_id, species, rarity, evolution_stage, hp)
VALUES (
    '44444444-4444-4444-4444-444444444444',
    '33333333-3333-3333-3333-333333333333',
    'Plastigon',
    'common',
    'spawnling',
    100
)
ON CONFLICT (id) DO NOTHING;

-- Sample daily mission
INSERT INTO public.missions (id, title, objective, xp_reward, expires_at)
VALUES (
    '55555555-5555-5555-5555-555555555555',
    'First Patrol',
    'Verify 1 nearby garbage hotspot',
    75,
    NOW() + INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;
