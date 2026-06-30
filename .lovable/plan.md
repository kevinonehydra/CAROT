# Turnkey ↔ Specialist Gating, Trust Tiers & Invite-Only RFPs

Your guidance drives the order: **ship the trust tier and the hard gates/filters first**; the weighted match percentage is a v2 layer. This plan delivers Phase 1 + 2 now and explicitly parks the percentage engine for later.

## What changes for users

- **Operators choose their builders.** When an owner/operator (Raxio, telcos, banks, etc.) posts an RFI/RFP/RFQ, they see the full list of qualified turnkey builders and tick exactly who is allowed to see and respond. No one else — and **never a specialist** — can see that request.
- **"Turnkey builder" becomes earned, not self-declared.** To list as turnkey you must submit evidence of: (1) Uptime Institute Tier Designer personnel, (2) ≥3 completed turnkey builds. Until verified, the company cannot see or respond to RFPs.
- **Specialists are structured too.** A specialist records which turnkey builder(s) contracted them and how many projects — so that space stays controlled. Specialists never see operator RFPs.
- **Trust shows as a tier, not a naked score.** Cards show a tier badge (**Leader / Established / Verified / Unverified**) plus the inspectable evidence (certs verified, projects, value delivered). The raw number stays internal, used only to sort and break ties.

## Phase 1 — Trust tiers + hard gates (this build)

### Data model
- `dc_providers`: add `turnkey_qualified boolean`, `tier_designers jsonb` (named personnel + evidence), `turnkey_build_count int`, `turnkey_evidence text[]`; for specialists add `contracted_by text[]` (turnkey builders) and `contracted_project_count int`.
- New table `dc_opportunity_recipients` (`opportunity_id`, `provider_id`/`recipient_user_id`) — the operator's allow-list.
- RLS: an opportunity + its responses are readable **only** by the creator and users whose provider is on the recipient allow-list **and** is a qualified turnkey builder. Specialists are excluded by policy.
- Trust tier derived from the existing internal `score` column (kept, hidden from display).

### UI
- **Add/Edit company (turnkey path):** new required evidence fields (Tier Designer personnel, ≥3 builds + links). Submitting flags `turnkey_qualified=false` pending verification; until then a clear "Pending qualification" state and no RFP access.
- **Opportunity Board:** when posting, operator gets a searchable, tickable list of qualified turnkey builders to target. Builders see only opportunities they were invited to. Specialists never see the RFP surface.
- **Cards & passports:** remove the bare numeric score; show tier badge + evidence stats. Applies to Find Partners cards and the public passport.

## Phase 2 — Hard requirement filters (this build)
Browse/search gets gate-style filters (region, required certification, minimum capacity, availability) that **exclude** non-matching vendors rather than softly downranking them.

## Parked for v2 — Weighted match percentage
Soft-signal weighting (specialization depth, project-type fit, price band, timeline) producing a "94% match" shown only inside search results with reasons attached. Not built until there's enough vetted, structured passport data to discriminate.

## Technical notes
- Migration adds columns + `dc_opportunity_recipients` with GRANTs and RLS (allow-list + turnkey-qualified check via a security-definer helper, mirroring `can_view_expansion_spec`).
- Tier derivation helper in `src/lib/dc-marketplace.ts` (`computeTier(score, verified, badges)`), reused by cards, passport, and analytics.
- Verification of turnkey evidence routes through the existing `dc_verification_requests` flow.

Confirm and I'll start with the migration + trust tier display, then the invite-only RFP gating.
