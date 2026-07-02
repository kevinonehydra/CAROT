# Plan: Clean live data + add a "Sample Data" showcase tab

## Goal
Make the tool investor-honest: the live product shows **no fake companies** and reflects genuine (currently empty) state, while a separate, clearly-labeled **Sample Data** tab shows exactly how each feature looks once the platform has traction.

## What's actually "fake" today
- The database holds **30 placeholder companies** in the provider table (all system-seeded, no real owner). These feed Insights, Find Partners, Match, Build Team, Inclusive Economy, Capability Map, and the "Live capability network · N providers" counter.
- Every other feature tab already reads live data and is empty, so they will correctly show real empty states with no change needed.

## Step 1 — Preserve the sample dataset, then clear live data
1. Snapshot the 30 seeded provider rows into a static file `src/lib/sample-providers.ts` (pure client-side constant, typed to match the existing `Provider` shape). This becomes the data source for the Sample Data tab — it never touches the database.
2. Run a migration that deletes only the system-seeded rows:
   ```text
   DELETE FROM public.dc_providers WHERE created_by IS NULL;
   ```
   Real companies registered by users (`created_by` set) are untouched.

After this, all live tabs show authentic empty states, and the sidebar counter reads "0 providers" (real).

## Step 2 — Add one "Sample Data" tab
- Add a new sidebar entry at the top (its own group, e.g. **"Preview"**) labeled **"Sample Data (Demo)"** with a distinct icon and a small "DEMO" badge so it's never confused with live data.
- The tab renders a **populated version of the marketplace** driven entirely by `sample-providers.ts`:
  - The existing `HubOverview` component (KPI strip, coverage globe, verification ring) fed the sample providers.
  - A read-only provider directory grid using the same card styling as Find Partners.
- A prominent banner at the top of the tab:
  > "Illustrative preview — this is how CARROTT looks with an active network. No live company here is real; this shows the product at scale."
- All actions in this tab are display-only (no register/contact writes).

## Step 3 — Remove lingering placeholder wording
- Ensure empty-state copy on live tabs is intentional and confident (e.g. Find Partners empty state: "No companies have listed yet — be the first" with a link to List Your Company), rather than looking broken.
- Keep the "Live capability network" counter honest (it will show the real count).

## Out of scope
- No changes to business logic, scoring, matching, or database schema beyond the single delete.
- No duplication of every tab — one consolidated Sample Data showcase captures the intent ("this is how the feature would look with traction") without cluttering the journey.

## Technical notes
- New file: `src/lib/sample-providers.ts` (static array, ~30 records).
- Edit: `src/pages/Marketplace.tsx` — add the tab to `TAB_GROUPS`, add a `TabsContent value="sample"`, wire the sample dataset + banner, tidy empty-state copy.
- Migration: single `DELETE` on `dc_providers` for system-seeded rows.
- Verify with a typecheck and a quick Playwright screenshot of both the empty live tab and the populated Sample Data tab.
