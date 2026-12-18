# TRAVEL FRAGMENTS V114 RC1 — 2026-12-18
Status: release candidate, not deployed or fully accepted.

## Frozen design baseline
V113.5, approved visually by the user. Historical Kyushu is the reference for shared geometry, with subsequently approved changes taking precedence. Neutral dark palette: paper #151517, surface #202023, secondary #2B2B2F, border #404044, primary text #F6F3F1, secondary text #BCBCC3, hero #1B1B1E, timeline #77777E. Destination accents are reserved for selected controls, primary actions, time, dots and meaningful emphasis. Warnings use semantic colors. Light mode and publication assets remain unchanged. Do not change destination colors or geometry without approval. New destinations use shared templates and data/art assets, not per-destination CSS forks.

## Release gate
- PASS: 22 Node test files (see node-tests.txt), including new neutral palette and token contrast tests.
- Historical evidence only: V113.5 embedded Chromium 96 style samples, no page errors; V113.4 192 basic layout samples. Not rerun for RC1.
- Pending: real hosted map and bidirectional navigation, Safari device, PWA offline, full rendered contrast/accessibility, QR camera scan and print, public/private export review, deployment and rollback drill.

## Deployment and rollback
1. Export private/local trip data to a secure local backup using existing export controls; never commit it to a public repository. Preserve current deployed commit and V113.5 ZIP.
2. Deploy RC1 to a staging site with HTTPS, not directly over production. Check all four trips and tabs, old reader/kyushu.html redirect, map, date and plan switching, bookings, handbook and offline reload. Check QR destinations with a real phone. Verify no private data is publicly served.
3. Run tests on iPhone Safari and desktop; compare light/dark screens with V113.5. Record Pass/Fail/Blocked per check. Do not promote with unresolved blocking issues.
4. After acceptance promote the exact tested commit. Roll back by redeploying the prior commit, with a fresh service-worker cache namespace if needed. Preserve local storage; do not clear site data before backup. Verify rollback online and offline. No automatic data migration in RC1.
