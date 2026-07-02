# CARROTT — Complete Platform Guide & Narration Source

> Purpose of this document: a single, self-contained, plain-language description of everything the CARROTT platform does, tab by tab, written so that ChatGPT (or any AI tool) can read it and generate a narrative teaching video script, voiceover, tutorial, or walkthrough. It explains WHAT each area is, WHY it exists, WHO uses it, and HOW to use it step by step.

---

## 1. What CARROTT Is (the 30-second pitch)

CARROTT stands for **Capability Intelligence that Assures Readiness, Ranks Opportunities and Routes Trusted Trade** — Critical Infrastructure Intelligence for data centers. It is two things in one platform:

1. **A readiness & assessment engine** — teams benchmark facilities and designs against the Uptime Institute Tier Standards (Tier I–IV) and TIA-942 (Rated 1–4), capture field evidence (photos, video, GPS), and generate professional standards-mapped reports.
2. **A Data Center Capability Exchange & Intelligence Hub (the Marketplace / IDCMP)** — owners and developers who want to build or expand data centers find the builders, specialists and operators who can deliver, plan capacity and cost, assess sites, assemble full project teams, and access global supply/risk intelligence — across every continent.

The platform deals with hundred-million-dollar infrastructure, so it is designed to feel like an institutional "command center," not a simple directory.

**Who uses it:**
- **Auditors** — run inspections and produce certification-grade reports.
- **Auditees** — facility owners viewing their audit progress and results.
- **Planners / Owners / Developers** — people who want to build or expand a data center.
- **Providers** — turnkey builders, discipline specialists, and operators who list their capabilities.

---

## 2. Getting In (entry & navigation)

- **Sign in** at `/auth` with email/password or Google. New users complete onboarding (create or join an organization).
- After sign-in you reach the **Portal Select** screen with three choices:
  - **Auditor** (gated by access code) → audit dashboard.
  - **Auditee** → read-only view of audits.
  - **Marketplace (IDCMP)** → the capability exchange and intelligence hub.
- The Marketplace has a **left-hand vertical journey sidebar** that groups every tab into a logical sequence. A **theme toggle** (light "instrument paper" / dark "control room") sits in the header, and a **notification bell** surfaces alerts.

---

## 3. The Marketplace, Tab by Tab (this is the heart of the narration)

The tabs follow the real-world data-center journey: understand → plan → source & build → verify → intelligence → grow → manage your company.

### OVERVIEW

**Insights (default landing tab)**
- What it is: a personalized digest — the first thing users see. It summarizes live platform signals: how many providers exist, continents covered, disciplines, verified network percentage, and open opportunities.
- Why: gives anyone a single-glance understanding of what they're looking at before diving into detail.
- How to use: read the summary KPIs and pillar cards, then click a call-to-action ("Match my project," "Browse providers," "List your company") to jump to the right tab.

### 1 · PLAN & DESIGN

**Site Selection (AI Site Advisor)**
- What it is: an AI tool that scores a prospective site for data-center suitability against TIA-942-B.
- Why: catch deal-breaking site risks (power, water, fiber, hazards) before committing capital.
- How to use: enter the site details, run the analysis, and read the suitability score plus the list of risks around what you're trying to build.

**Plan & Cost (Readiness & Cost Planner)**
- What it is: a transparent CAPEX and readiness estimator.
- Why: owners only need to know what they know; the tool fills in the engineering benchmarks.
- How to use:
  1. Enter **Total IT load (kW)**.
  2. Enter **Number of racks** (left column, directly under IT load).
  3. Choose **cooling type** (air / in-row / rear-door / liquid-immersion — each carries a cost multiplier).
  4. Choose **build type** (new build vs. retrofit; retrofit is cheaper).
  5. Read the output: estimated CAPEX range (benchmark $10M–$15M per MW), rack/IT-load summary, a **readiness %**, and a "what's missing" checklist (land, power, fiber, water, budget, cooling decision, timeline).
  6. There's also **cooling advice** based on your IT load.

**Expansion Specs**
- What it is: existing operators publish specs for expanding their facilities; specialists can respond.
- Why: connects live expansion demand to the specialists who can fulfill it.
- How to use: operators upload specification documents. Documents can be **previewed faintly (watermarked)** by anyone, but **downloading is gated behind an active subscription**. Niche specs are only visible to specialists whose capabilities match.

### 2 · SOURCE & BUILD

**CARROTT Match**
- What it is: matches a project (capacity, tier, region, disciplines) to the providers who can actually deliver it.
- How to use: define your project parameters and review ranked matches.

**Build Team**
- What it is: assembles a complete project team across every discipline, showing options and gaps.
- How to use: review the generated team; gaps highlight disciplines with no suitable provider yet.

**Find Partners (3D Globe directory)**
- What it is: an interactive 3D Earth where each continent surfaces its #1 ranked company for the selected category, with full contact details (address, landline with country code, email).
- Why: a fast, visual way to find the top provider in a region/discipline.
- How to use: rotate/zoom the globe, switch categories (e.g. Cabling, Power, Cooling) and the markers update to the leader for that category; click a marker to see contact details; click outside to dismiss. Filter by Builders / Specialists / Operators.

**Opportunities**
- What it is: an opportunities board where projects and tenders are posted.
- How to use: browse open opportunities and respond.

**Inclusive Economy**
- What it is: surfaces capable emerging, local and SME specialists alongside established global partners.
- Why: ensures smaller capable firms are visible, not just the giants.

### 3 · VERIFY & TRUST

**Audit Gaps**
- What it is: maps audit findings/gaps to specialists who can remediate them.

**Verification**
- What it is: a trust layer with verification badges. Providers request verification; a verification center reviews it.
- How to use: providers submit verification requests; verified status raises trust and ranking.

**Reviews**
- What it is: proof-based provider reviews and reputation scoring.
- How to use: leave ratings backed by proof; aggregate ratings feed provider reputation.

### 4 · INTELLIGENCE

**Intelligence**
- What it is: the intelligence layer — site, build, audit and market intelligence, including supply risks and scarce-skill signals.

**Capability Map**
- What it is: a geographic supply/demand visualization — a 3D globe that colors continents by coverage (Strong / Moderate / Thin / None) plus a heat-map matrix.
- How to use: click a continent on the globe or the matrix to inspect coverage; selection is bi-directional.

**My Analytics**
- What it is: provider analytics — global and continental rankings and a personal performance dashboard.

### 5 · GROW & LEARN

**Specialist Talent**
- What it is: a talent marketplace for individual specialists/skills.

**Academy (CARROTT Academy)**
- What it is: an institutional training & certification directory. Institutions and OEMs list programs (free or paid).
- How to use: browse/search programs; institutions self-list their offerings.

### YOUR COMPANY

**List Your Company**
- What it is: self-registration for providers.
- How to use: choose your type (Turnkey Builder / Specialist / Operator). Pick what you specialize in from a searchable dropdown of every data-center component (MEP families). Operators enter only operational capacity (MW) and planned capacity (MW). Builders/specialists add experience, capabilities and evidence. **Ranking is auto-scored from profile depth** — more verifiable detail means a higher rank and better placement on the globe and in directories.

---

## 4. The Audit Side (for completeness)

- **New Audit:** create a TIA-942 / Uptime project (project number, DC name, location, prepared by, sections).
- **Audit Detail:** edit sections, capture evidence (photo/video/audio with GPS), record observations, risks and recommendations. AI can classify equipment in images.
- **Audit Report:** compiles sections, evidence and a compliance matrix; export HTML/PDF; email the report.
- **Scoring:** TIA-942 areas mapped to Rated 1–4; Uptime topology classified Tier I–IV from concurrent-maintainability and fault-tolerance flags; readiness scored per domain (Electrical, Mechanical, Telecoms, Architectural, Fire & Safety, Security).

---

## 5. Suggested Narration Flow (for the teaching video)

1. **Open on the problem:** building a data center costs hundreds of millions — and the knowledge is fragmented. CARROTT puts auditing, planning, sourcing and intelligence in one command center.
2. **Sign in → Portal:** show the three portals.
3. **Start at Insights:** "Here's the whole platform at a glance."
4. **Walk the journey left-to-right down the sidebar:** Plan & Design → Source & Build → Verify & Trust → Intelligence → Grow & Learn → List Your Company.
5. **For each tab:** state WHO it's for, WHAT problem it solves, and a 2-step HOW.
6. **Close on the globe:** the visual "wow" — top providers per continent, live.
7. **Call to action:** plan a project, find partners, or list your company.

---

## 6. Quick Tab Index (for chaptering the video)

| # | Tab | One-line purpose |
|---|-----|------------------|
| 0 | Insights | Whole platform at a glance |
| 1 | Site Selection | AI site suitability + risks (TIA-942-B) |
| 2 | Plan & Cost | CAPEX + readiness estimator |
| 3 | Expansion Specs | Operators post specs; specialists respond (gated downloads) |
| 4 | CARROTT Match | Match project to capable providers |
| 5 | Build Team | Assemble a full multi-discipline team |
| 6 | Find Partners | 3D globe of #1 providers per region |
| 7 | Opportunities | Project/tender board |
| 8 | Inclusive Economy | Surface emerging/local/SME firms |
| 9 | Audit Gaps | Map findings to remediation specialists |
| 10 | Verification | Trust badges |
| 11 | Reviews | Proof-based reputation |
| 12 | Intelligence | Supply risk + scarce-skill signals |
| 13 | Capability Map | Geographic supply/demand globe |
| 14 | My Analytics | Provider rankings dashboard |
| 15 | Specialist Talent | Individual talent marketplace |
| 16 | Academy | Training & certification directory |
| 17 | List Your Company | Provider self-registration (auto-ranked) |
