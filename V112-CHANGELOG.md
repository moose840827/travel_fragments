# V112.1 — Token migration and baseline repair
- Source: uploaded V110 archive, commit 9d11690fa67083a92dcf8b0e1d1665311b115a43.
- Reader CSS now consumes existing capsule, hero, H2, code and timeline tokens with original literal fallbacks. Preserve actual cascade: timeline 72px desktop / 66px narrow; 78px base. No visual redesign.
- Restored two PDF filenames from #Uxxxx encoding; original SHA-256 assertions pass.
- Service worker cache V112; cleanup includes obsolete V99–V111 caches. Historical version assertions now check minimum version rather than exact old cache name. V105 static assertions updated for token references.
- All 17 existing Node test scripts pass. Browser navigation blocked by environment administrator; no browser visual, offline or print acceptance claimed.
- Existing shared logo, data, rendering modules and original PDFs preserved. Further component consolidation and formal Golden Master pending.
- Rollback: retain uploaded V110 archive and export local JSON before deployment. No data schema changes.

# V112.2 — Shared component token wiring
- Continued existing single reader; connected hero, heading and code font families, hero sizes and positioning, card radius, timeline title/dot/ring and mobile hero radius to existing tokens with identical literal fallbacks. Preserved selector order and specificity.
- Frozen existing seven icon paths; invalid index returns empty markup. Existing button helper and date/nav rendering preserved.
- Cache bumped to tf-v112-core-2. V98 assertion now rejects legacy --tf-radius declaration rather than legitimate named token references. Added V112.2 token and markup test; 18/18 Node scripts pass.
- No travel data, artwork, PDF, or schema edits. No browser computed-style or visual acceptance; original Golden Master comparison still pending. Rollback to V112.1.

# V112.3 — Publishing identity
- Shared existing logo geometry via TFBookCover.logoMarkup and logoPolygon; standalone SVG parity enforced by tests. Existing shape retained, not re-traced.
- Shelf and cover use shared departure-month season centers 12.5/37.5/62.5/87.5%; existing shelf gap width and print gap width retained. Explicit readerDetails.cover takes precedence over legacy volume mapping.
- Cache bumped to tf-v112-core-3. Regression harness loads booklet before app as actual index.html does. Added 16 cover-pair markup tests. No trip data, artwork, original PDF or storage changes. Browser, QR camera and physical print tests pending. Rollback V112.2.

# V112.4 — Reservation data identity
- Refined A/B deduplication to include date, category, title, start time and place. Explicit alternative inclusion or locally stored code/status preserves its own entry. Existing exclusion and lodging rules retained. No storage migration or travel data edits.
- Added regression cases for distinct times/places, local credentials and explicit inclusion/exclusion. All 19 Node scripts pass; existing counts 6/10/14/0 unchanged. Cache bumped to tf-v112-core-4.
- Legacy keyword inference and heuristic identity remain; explicit shared Booking IDs and public/private export audit are pending. Browser tests not run. Rollback V112.3.

# V112.5 — Reader navigation
- Independent scroll keys for booking and handbook; itinerary/map retain per-date keys, with legacy fallback. Restore saved scroll on initial render. Quick mode preserves first visible entry anchor; map detail links back to corresponding itinerary entry.
- Existing per-book date, plan and quick storage retained. No data migration. Cache bumped to tf-v112-core-5. Browser layout, async map scroll and device testing remain pending. Rollback V112.4.

# V112.6 — Legacy reader cleanup
- Removed three unreferenced legacy modules: core/kyushu-reader.js, core/kyushu-booklet.js, core/kyushu-sync.js (89,797 bytes uncompressed). Retained reader/kyushu.html redirect for old links.
- Kept all CSS unchanged: cascade and offline export depend on existing order; browser computed-style evidence required before deduplication.
- Cache bumped to tf-v112-core-6. Added static reference and precache path checks. All 21 Node test scripts passed. No browser or live deployment acceptance. Rollback V112.5.

## V113.1
- Stop reader map animations before removal; detach move/zoom callbacks and clear stale references.
- Disable animated programmatic camera transitions and resize panning to avoid teardown races.
- Bump service worker cache and retain legacy cache cleanup.
- All 21 existing Node test files pass; embedded Chromium 192/192 basic layout checks, zero page errors. Independent page per trip. Live deployment, real tiles and pixel-level acceptance pending.

## V113.3
Historical Kyushu V72 HTML comparison: restore system-first body font, mobile itinerary card padding 16px, full timeline stop padding 18px/14px. Quick mode and desktop preserved. No color or data changes.

## V113.4
- Align V98 body-font assertion with V113.3 historical Kyushu baseline; retain other assertions.
- Rotate service worker cache and remove obsolete V113.1/V113.3 core caches.
- 21 Node test files passed. Embedded Chromium layout rerun; see accompanying report. External network, real-device, print and deployed PWA remain unverified.

## V113.5 — Neutral dark mode
Shared dark palette now uses neutral paper, surfaces, borders, secondary controls and timeline; destination accents remain on selected controls and emphasis. Ordinary booking codes no longer use warning orange. Light palette unchanged. 21 existing Node test files passed; 96 embedded Chromium style samples, zero page errors. External network and device acceptance pending.

## V114 RC1
- User-approved V113.5 neutral dark mode frozen as candidate baseline. No UI or travel-data changes.
- Cache namespace tf-v114-core-1; cleanup now includes V113.5 and prior V114 core caches, excluding active cache and map tile cache.
- Added neutral palette/contrast regression test and release checklist. 22 Node test files passed. Hosted/device acceptance pending.
