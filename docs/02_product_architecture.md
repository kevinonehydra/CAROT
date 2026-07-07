# CAROT Product Architecture

## Overview

CAROT is a closed-loop capability-intelligence platform for the data center industry. It connects three capabilities the market currently treats as separate tools — **audit readiness**, **trusted sourcing**, and **cross-border trade** — inside a single secure system.

The platform helps teams structure audit evidence, qualify and rank partners, and route verified needs to vetted builders and specialists — all organized around a guided journey: **Plan & Design → Source & Build → Verify & Trust → Intelligence**.

## Core Layers

### 1. User Interface

An authenticated workspace covering audit preparation, evidence workflows, partner discovery, opportunity ranking, and trade execution — with organisation-specific access.

### 2. Authentication

Users access the system through protected sign-in flows that secure entry to organisation workspaces and gated commercial data.

### 3. Organisation Access Control

Organisation-assignment logic separates user data and prevents unauthorised organisation switching, ensuring each participant only sees what they are entitled to.

### 4. Data Layer

A Supabase-backed data layer with row-level security. Access policies are enforced per organisation to support secure multi-tenant use.

### 5. Trust Engine

Partners earn structured tier badges — **Leader / Established / Verified** — through a **10-point Turnkey Qualification gate**, replacing self-reported claims with verified capability. Evidence follows an *aggregate, don't store* model: sensitive documents are referenced from where they already live rather than duplicated.

### 6. Match Engine

A transparent, weighted relevance model ranks opportunities and partners against stated requirements, so decisions are driven by verified fit rather than marketing.

### 7. Trade & Logistics Layer

Invitation-gated RFP / RFI exchange, private supplier price lists, and a logistics exchange with container visualization, HS-code auto-pull, and Incoterms-based bidding — built for cross-border reality.

### 8. Future AI Review Layer

The AI layer is intended to assist with:

- Evidence classification
- Document summarisation
- Evidence-to-control matching
- Missing-evidence detection
- Readiness and risk scoring
- Human-reviewed recommendations

## Design Principles

- Closed-loop, not point-solution
- Organisation-level data separation
- Trust through structured verification, not self-report
- Aggregate, don't store — respect data confidentiality
- Explainable, transparent scoring
- Privacy by design for sensitive commercial data
- Human-in-the-loop review
- Preparation and decision support, not certification replacement
