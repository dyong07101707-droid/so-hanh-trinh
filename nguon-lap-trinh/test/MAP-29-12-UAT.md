# Map upgrade 29/12/2026
- Publicly published baseline 7463b2d; preserve existing public/owner book storage, sync, route and backup.
- Four group filters incl. legacy unclassified; map markers and place panel share the category, explicit category field in activity editor. Existing records unchanged until individually edited. Google Maps search and directions deep links, directions only for valid saved coordinates and no origin embedded. Google Maps can select current device position; no paid API required for these links.
- GPS watch only on explicit button press; update blue marker and accuracy, center initially, stop on button, tab hidden or leaving trip. No persisted GPS data. No location real permission/physical device test performed.
- Browser QA on disposable local origin with mock GPS and 4 labeled dummy points: 51/51 checks at 1200/390/360 px. No state writes from filter or GPS. Fix mobile header overflow and places panel visibility. Unit tests: 20/20 (incl. existing store revision/backup tests and mocked private book payload).
- To rerun browser fixture locally, copy test/map-ui-qa.html to public/ temporarily, start Vite, open /so-hanh-trinh/map-ui-qa.html, remove fixture before production build. Do not run on an origin with private book access.
- No actual Đà Lạt destinations imported; no changes to any existing trip data or private book access.
