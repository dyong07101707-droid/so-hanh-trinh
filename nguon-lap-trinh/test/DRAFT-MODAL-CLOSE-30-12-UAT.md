# Draft modal dismissal — 30/12/2026

User requested X, Escape and outside-click/tap dismissal of shared add/edit forms; no production release. All use the existing Cancel behavior and do not persist values; disabled while saving. Sticky header keeps X visible during form scrolling.

Build and 23 unit tests passed. Draft-only Chromium visitor mode at 1200x600, 390x844 and 360x640 (touch emulation): all three dismiss methods passed, inside click retains form, canceled values leave local snapshot exactly unchanged, X remains visible after scroll, regular Save succeeds in synthetic local data, no Supabase requests. Local draft served on loopback only; production assets and DB unchanged.