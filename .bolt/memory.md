# Project memory

## Product intent & audience

- **LEXFORGE** — a multi-agent legal compliance analysis platform for product/feature regulatory review (Vite + React).
- Core flows: user describes a product feature, selects jurisdiction (8) + regulatory domain (8), runs a 7-agent analysis pipeline (jurisdiction mapping, statutory retrieval, obligation extraction, conflict detection, compliance architecture, rights guardian, amendment monitoring).
- Key features: Legal Evidence Vault (PDF/DOCX uploads, 20 MB, private per-user bucket + simulated corpus of 19 provisions across 8 jurisdictions), Regulatory Conflict Matrix (side-by-side conflicting provisions), AI Compliance Architect (P0/P1/P2 prioritized technical solutions), Live Amendment Simulator (3 pre-drafted amendments; injection reruns full analysis with history), Rights Guardian (auto-protects erasure deadlines & breach clocks as unweakenable "Protected Rights"; flags unresolved conflicts for human legal review), dashboard with history/stats/risk badges, downloadable PDF reports.
- Every quotation must be verbatim from corpus text, never paraphrased/fabricated; unsupported claims flagged UNVERIFIED.
- All data clearly labelled as simulated demonstration; legal disclaimer on sign-in screen, in-app, footer, and every PDF.
- Auth: email/password (6+ chars), per-user data isolation.

## Brand personality & voice

- Professional, authoritative legal-tech tone; precision and traceability emphasized (verbatim citations, section numbers, jurisdictions).
- Trustworthy but transparent about simulation status; compliance/safety-first framing.

## Visual design & UX direction

- Live pipeline view showing each agent step as it runs; trace panel with per-agent findings.
- Conflict matrix: side-by-side cards with jurisdiction, section number, exact quotation, obligation, collision explanation, severity, resolution path.
- Drag-and-drop uploads with type checking; browsable demo corpus.
- Risk badges, stats cards, one-click PDF export.
- Lucide icons for logos (per global instructions); modules imported via `@/` alias.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, Supabase (auth, Postgres, private per-user storage bucket), `@/` path alias.
- 4 tables with RLS enabled, owner-scoped policies (analyses, uploads, amendments, reports) — each user sees/modifies only their own rows.
- No extra UI/icon/theme packages beyond template defaults unless requested.
- Build and typecheck pass; verified deployed security posture.

## Open questions & assumptions

- Legal corpus is simulated demo data; real statutory sources/API integration is a future concern.
- Amendment simulator limited to 3 pre-drafted amendments.
- PDF report generation approach not yet confirmed (client-side lib vs. other).
- Assumed single-tenant-per-user model; no team/org sharing yet.