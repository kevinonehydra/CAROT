# Intercontinental Data Center Marketplace (IDCMP)

A new sign-in-gated portal that connects data center **owners (buyers)** with **turnkey builders** and **specialist providers (sellers)** — plus a readiness + cost planner and an interactive 3D globe for picking where to build.

## 1. Portal restructure
`PortalSelect.tsx` becomes a 3-card grid:
- **Auditor** (existing)
- **Auditee** (existing)
- **Marketplace (IDCMP)** → routes to `/marketplace`

All three stay behind sign-in (no anonymous access), so every planner submission and registration captures a lead.

## 2. Owner-side: Readiness & Cost Planner (`/marketplace`)
A focused form — owners only specify what they know, specialists handle the rest:
- **IT load**: kW per rack and/or total IT load (kW / MW)
- **Cooling type**: Air (CRAC/CRAH) · In-row · Rear-door · Liquid/Immersion — each carries a cost multiplier
- **Build type**: New build vs. Retrofit (retrofit is cheaper)

**Cost engine (transparent benchmark):**
```text
Base: $10M–$15M per 1 MW (new build, basic spec)
Retrofit: ~0.55–0.7x of new build
Cooling multiplier: air ~1.0x, in-row ~1.1x, rear-door ~1.2x, liquid/immersion ~1.35x
Output: estimated CAPEX range + rack count + total IT load summary
```
Plus a **readiness checklist** scoring how prepared they are (land, power, fiber, water, budget, cooling decision, timeline) → a readiness % and "what's missing" list. Submissions are saved as leads.

## 3. The Globe (real 3D, react-three-fiber)
- Add `@react-three/fiber@^8.18`, `@react-three/drei@^9.122`, `three`.
- Rotatable / draggable Earth with continent labels (Africa, Asia, Europe, North America, South America, Oceania), Google-Earth-style auto-rotate + drag-to-spin + zoom.
- Clicking a continent filters the directory to providers in that region.
- Each continent must surface its leaders (e.g. Africa → Master Power Technologies), ordered by rank.

## 4. Seller-side: Provider directory + registration
Two provider classes, both ranked the same way:
- **Turnkey builders** — full data center delivery.
- **Specialists** — pick from: Fire protection, DCIM/BMS, Power/Fibre/Network cabling, Civil & construction, Busbar, Distribution boards, Generators, UPS & batteries, MV switchgear, Cooling & ventilation, Earthing & lightning protection, Internal/external lighting, IT racks & rack PDU.

Providers self-register with: company, continent/country, type, years of experience, project count, total project value, capabilities, and evidence (project descriptions/links).

**Ranking = auto-score from profile depth.** More verifiable detail (experience years + project count + total value + evidence richness) ⇒ higher rank. Directory and globe lists sort by this score.

## 5. Backend (Lovable Cloud)
New tables (RLS + GRANTs):
- `dc_providers` — provider profiles, type, continent, country, score, capabilities[], experience fields, created_by.
- `dc_planner_leads` — owner planner submissions (IT load, cooling, build type, estimate, readiness score, user_id).
- Computed `score` via DB function/trigger from profile-depth fields; directory reads sorted by score.

RLS: any signed-in user can read providers; users manage only their own provider/lead rows.

## Technical notes
- New pages: `Marketplace.tsx` (hub w/ planner + globe + directory tabs), `ProviderRegister.tsx`. New route `/marketplace` behind `ProtectedRoute`.
- Globe in its own component, lazy-loaded to keep bundle lean.
- Cost + readiness logic in a pure `src/lib/dc-planner.ts` module (unit-testable).
- Seed a few real leader entries per continent (e.g. Master Power Technologies, Africa) so the globe isn't empty.

## Suggested build order (each verifiable)
1. Backend tables + functions.
2. Portal 3rd card + `/marketplace` route + planner (cost/readiness).
3. Provider registration + directory with ranking.
4. 3D globe + continent filtering, wired to directory.

I'll implement in this order and verify each layer builds before moving on.