# Studio performance and accessibility audit — 2026-12-20

Scope: Studio preview only. Keep preview noindex and do not deploy these changes to production without an explicit promotion.

## Verified transfer-size improvement

The existing local Playfair Display variable fonts used uncompressed TrueType files. Studio now prefers losslessly compressed WOFF2, retaining the original TTF files as a compatibility fallback and the OFL license.

| Font | Original TTF | WOFF2 | Reduction |
|---|---:|---:|---:|
| Regular | 300,724 B | 106,440 B | 194,284 B (64.6%) |
| Italic | 278,688 B | 104,028 B | 174,660 B (62.7%) |
| Total | 579,412 B | 210,468 B | 368,944 B (63.7%) |

The WOFF2 fonts were produced from the existing TTF assets without subsetting. fontTools reopened both files successfully; both retain the 400–900 weight axis and original glyph counts (1,103 regular; 1,101 italic). These are asset-size measurements, not measured page-loading speed or aggregate transfer size. Browsers only fetch font faces they use, and caches/network compression may affect transfer savings.

The 19,680-byte WebP hero portrait already has explicit dimensions and a high fetch priority; keep it intact.

## Improvements applied

- Make the homepage hero visible immediately; keep the editorial movement below the hero and reduced-motion behavior. This addresses avoidable initial opacity/translation animations on probable LCP elements without claiming a measured LCP gain.
- Remove redundant per-pointer and scroll work from the old auto-hiding header implementation; final CSS keeps the navigation visible anyway.
- Give light-surface keyboard focus rings a contrast-appropriate brand color, preserve dark book-spine focus rings, and respect forced-colors mode.
- Correct carousel guidance when the fallback scroll mode is horizontal.
- Give generated photo-viewer buttons descriptive accessible names and initialize the modal image with an empty alt before selecting a photograph.

## What is not verified yet

The local Chromium launcher resolves to a wrapper whose browser executable is absent, so this audit could not independently produce viewport screenshots, Lighthouse scores, or LCP/INP/CLS timing. The preview's CI browser checks are the functional regression gate; they do not establish field Core Web Vitals or full WCAG conformance.

## Before promotion

1. Run the existing source audit, JavaScript syntax check and Playwright workflow. Include homepage, opportunities, speaking, press and experience pages at 320, 390 and 1440 px, plus landscape and reduced motion.
2. Perform mobile and desktop Lighthouse or Chrome DevTools lab runs on the preview, with three cold-cache runs per route. Inspect LCP element, CLS shifts, accessibility issues, and interaction delays. Avoid scoring claims based only on file sizes.
3. Verify keyboard-only operation (menu, carousel, photo dialog, skip link, press/download links), light and dark mode, high contrast, 200% zoom, and screen-reader names. Test at least Safari and Firefox in addition to Chromium.
4. Review CSS cascade: 52 KB shared CSS and repeated overrides; avoid wholesale cleanup until screenshot regression coverage exists. Measure used CSS before extracting unused or page-specific styles.
5. Confirm font loads are WOFF2 first; consider a single regular face preload only if lab traces demonstrate font-discovery delay. Do not preload incidental images or both fonts without evidence.
6. Review production security headers, TLS, dependency/network requests and analytics consent configuration separately. The static preview source does not establish live-response security headers.
7. After public release, monitor mobile and desktop field performance: target the 75th percentile LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 when sufficient real-world data is available.

References: [Web Vitals](https://web.dev/articles/vitals), [MDN WOFF formats](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/WOFF).

## Follow-up technical QA: interest galleries and media kit

Snapshot examined: Studio commit [65898c7](https://github.com/dultenrichard/dulten-studio/commit/65898c7589ed82d7fa3eeea929bc1bd12f86aa11). This is the source and initial CI baseline before the follow-up corrections below, not a claim about the current final deployment's timings.

### Verified checks

| Check | Result |
|---|---|
| Static HTML audit | 36 routes checked; all local links, unique IDs, image alt attributes, and preview noindex passed. |
| Independent local asset scan | 65 distinct page/resource reference pairs including CSS URLs; zero unresolved local asset references. |
| Main-page semantics | All non-redirect routes had one H1 and a skip link. |
| SEO preview checker | 36 HTML pages audited, zero errors or warnings. |
| Analytics preview guard | Passed; five self-test fixture scenarios passed in CI. |
| JavaScript and test source parsing | Syntax checks passed. |
| GitHub Playwright | [Run 50732701123](https://github.com/dultenrichard/dulten-studio/actions/runs/50732701123) passed 12 tests (30.1 seconds total suite time). |
| GitHub Pages | [Deployment 50732699773](https://github.com/dultenrichard/dulten-studio/actions/runs/50732699773) succeeded at the snapshot commit. |

The 12-test browser suite includes 25 main routes at 390×844, 1440×900, and 844×390 (75 route/viewport combinations), gallery scroll reversal and focus/Enter activation, six interest detail journeys, archive search, dialog open/Escape, conversion paths, menu Escape with returned focus, and media kit resource downloads. Eleven older redirects were covered by the static audit rather than the H1/layout browser loop. The suite's elapsed time is **not** page load speed or a Lighthouse benchmark.

Remaining image markup issue at the snapshot: the experience archive's campaign image (1000×1000) and rugby image (750×1000) lacked HTML width/height. Their CSS already reserves a crop ratio. The HTML owner subsequently added and verified the correct intrinsic attributes in [f586b41](https://github.com/dultenrichard/dulten-studio/commit/f586b4129989b2c8eb184d5854ef99853eb58cbb), so this markup issue is resolved.

### Concrete corrections

- **Media kit contrast:** dark-default links and eyebrow used burgundy #801818 on #101311; the calculated WCAG contrast ratio was only **1.84:1**. Switch these to shared theme accent tokens; dark theme foreground/background pairs yield **16.34:1**, and light-mode burgundy on cream #f5efe4 yields **8.90:1**, calculated from the hex colors. Download control borders follow text color; brand red and white remain the focus/hover treatment. The shared appearance script now controls the media kit as well: an explicit appearance selection overrides the system preference, which is used only as a no-JavaScript fallback. These ratios describe declared solid color pairs, not every pixel or independent WCAG conformance.
- **Reduced-motion and short-height return path:** loading a matching interest query, such as the return link for Art, used to scroll only the horizontal carousel in native fallback mode, leaving the visitor at the top of the page. The return path now reveals the gallery vertically and selects the requested card immediately without smooth scrolling.
- **Height-only viewport changes:** previously the gallery remeasured only when width changed. A persistent invisible 100svh probe allows it to update pinned/fallback mode when stable viewport height changes too, without treating a transient mobile address-bar resize as a change in layout requirements.
- **Mode switch semantics:** the visible “Dark mode”/“Light mode” button names describe the switching action. Removed contradictory aria-pressed state (e.g. “Dark mode pressed” while light mode was active); the button text remains unchanged visually.

### Outstanding validation and priorities

1. **P0:** Confirm the updated commit passes expanded keyboard, height-only resize, reduced-motion fallback, light/dark media-kit contrast, and small 320 px viewport checks. Chromium CI is the existing regression gate; also test Safari and Firefox plus screen readers and 200% zoom before release.
2. **P1:** Run mobile and desktop Lighthouse/DevTools on the deployed preview and audit LCP, INP, CLS, resource timing, actual font selection, and accessible names. The local environment still lacks its Chromium executable; an independent browser timing run remains unavailable. The public preview was also inaccessible through the available web text retrieval route. Do not invent field performance, device measurements, or accessibility scores.
3. **P1:** Check all external destination links and deployed response headers from a network-enabled browser. The local audit validates file/reference presence and existing browser tests validate external booking HREF values without submitting bookings; it does not establish third-party site availability or TLS/header policy.
4. **P2:** Record screenshot comparisons before extracting redundant CSS or altering gallery animation. Shared CSS and JavaScript are compact enough for a static preview but include historical overrides; a coverage-guided cleanup is safer than wholesale cascade changes.
5. **P2:** After public release, use consent-appropriate field measurement (where sufficient traffic exists), measuring the 75th-percentile Web Vitals; do not confuse the byte savings or passing functionality tests with measured experience in real visits.

No production repository changes, indexing changes, live tracking or publication actions were performed as part of this QA.
