# CARROTT Product Architecture

## Overview

CARROTT is designed as a secure audit-readiness workspace for data center certification preparation and technical compliance review.

The platform helps users organise audit evidence, manage workspace access, and prepare structured readiness outputs for data center compliance workflows.

## Core Layers

### 1. User Interface

The frontend provides an authenticated workspace for audit preparation, evidence workflows, reporting, and organisation-specific access.

### 2. Authentication

Users access the system through protected sign-in flows. The authentication layer supports secure access to audit workspaces.

### 3. Organisation Access Control

The platform uses organisation assignment logic to separate user data and prevent unauthorised organisation switching.

### 4. Data Layer

Supabase is used as the backend data layer. Database rules and access policies are being hardened to support secure multi-organisation use.

### 5. Audit Workspace

The audit workspace is intended to structure certification-readiness workflows, including evidence capture, documentation review, checklist tracking, and readiness reporting.

### 6. Future AI Review Layer

The future AI layer is intended to assist with:

- Evidence classification
- Document summarisation
- Evidence-to-control matching
- Missing evidence detection
- Audit-readiness recommendations

## Design Principles

- Organisation-level data separation
- Secure access control
- Evidence traceability
- Explainable outputs
- Human-in-the-loop review
- Preparation support, not certification replacement
