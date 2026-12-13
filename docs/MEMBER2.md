# CleanMon GO — Member 2 Roadmap & Architecture

## Five-Phase Roadmap

- **Phase 1: Backend foundation and database** — **COMPLETE**
- **Phase 2: AI garbage detection, classification and Intel OpenVINO integration** — **COMPLETE**
- **Phase 3: Game engine, monster spawning, captures, XP, evolution, multiplayer and duplicate detection** — **IMPLEMENTED** (awaiting `003_game_engine.sql` execution in Supabase SQL Editor for live 2-player DB verification)
- **Phase 4: Geospatial intelligence, civic reporting, privacy and cleanup verification** — **COMPLETE**
- **Phase 5: Frontend integration, testing, optimization and deployment** — **COMPLETE**

## Game Rules Reference

### XP Values
- Verified discovery: `50 XP`
- Monster capture: `100 XP`
- Independent confirmation: `25 XP`
- Daily mission: `75 XP`
- Raid completion: `200 XP`
- Verified cleanup: `500 XP`
- Restored hotspot monitoring: `100 XP`

### Proposed Severity Heuristic (Unvalidated)
- Garbage coverage: `30%`
- Waste category risk: `25%`
- Location sensitivity: `15%`
- Independent confirmations: `15%`
- Unresolved duration: `15%`

## Privacy, Safety & Civic Boundaries
- GPS identifies the responsible municipal jurisdiction, not the person who dumped garbage.
- Government complaints remain `draft` until user submission is confirmed.
- Players must not trespass, touch hazardous waste (`suspected_hazardous` = remote reporting only), or confront suspected dumpers.
- Personal movement history must not be publicly exposed.
