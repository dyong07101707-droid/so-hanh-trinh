# UI patch 2026-12-30
- Map/card/place text contrast, hierarchy, separate address/time, compact expandable notes; no persistence changes.
- Four vehicle choices. Motorcycle turns Google Maps directions to two-wheeler; day legs split at 3 intermediate waypoints, no MapTiler request or distance/time claim.
- Exact recorded Maps links for locations lacking GPS; no fabricated pins.
- Locked build succeeded; 23/23 unit tests. Chromium UI with synthetic trip, widths 1904, 1200, 390 and 360: text, note expansion, category filter, motorcycle/other modes, marker popup, no horizontal overflow, title not clipped; no real-device or external navigation claim.
- Authentication, cloud storage, existing trips, expenses and bookings unchanged.
