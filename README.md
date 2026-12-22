# Kibo Residences — Flagship Kenyan Real Estate Template

Architectural luxury real estate & property developer showcase for **Origin Technologies** (Nairobi, Kenya).

## Highlights
- **Art Direction:** Deep charcoal basalt (`#121211`), warm monolithic limestone (`#F4F0E8`), burnished bronze (`#A87C4F`), `Cormorant Garamond` + `Plus Jakarta Sans` + `JetBrains Mono`.
- **Interactive 3D Maquette:** Client-only Three.js **Kibo Tower & Garden Villas** explorer (`src/components/ResidenceExplorer3D.tsx`) synced live with the Private Viewing Scheduler.
- **Portfolio & Floor Plans:** 6 Nairobi residences across Westlands, Karen, Lavington, and Kilimani with filters, KSh/USD pricing, and interactive floor plate dossier modals.
- **KSh Payment & Mortgage Calculator:** Compare 0% 24-month developer off-plan schedules against Kenyan bank mortgages (13%–16%) with Nairobi 4% urban stamp duty estimates and 1-click advisor pre-fill.
- **AI Property Concierge:** Triggered cleanly from the sticky header & footer (`/api/concierge`).
- **Live Sales CRM (`/admin`):** Supabase-backed `public.realestate_viewings` pipeline with status updates, search, mobile card view, and CSV export.
- **n8n Automation Blueprint:** 1-click importable webhook-to-Gmail workflow in `n8n/realestate-viewing-workflow.json`.
