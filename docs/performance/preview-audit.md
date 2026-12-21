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
