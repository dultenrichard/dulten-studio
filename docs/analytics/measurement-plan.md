# Studio analytics and discoverability measurement plan

**Status: PREVIEW ONLY — optional analytics disabled.**  
Prepared 2026-12-20. No analytics property, external script, account, verification file, tag manager, cookie, network request or paid service is introduced by this plan. Do not add website verification, submit the Studio URL to indexing, or promote changes to production without owner authorization.

## What we actually need to measure

The purpose is to learn whether Dulten Richard's public record attracts relevant opportunities, and to improve readability and page performance. It is **not** to profile visitors or identify individual recruiters, journalists, employers, producers, mentors, or AI users.

### Recommended stack

| Stage / provider | Cost posture | Use | Limitations |
|---|---|---|---|
| Google Search Console | Free | Search impressions, clicks, CTR, query/page trends, indexing status, and the dedicated Search generative AI visibility report | Verified production site only. Search data is not total site traffic. Generative AI impressions are a subset of overall Search data; never sum them to the overall total. |
| Bing Webmaster Tools | Free | Bing search and indexing, and AI Performance (2026 public preview: citation counts, cited pages, sampled grounding queries) | Microsoft AI surfaces covered by the report only; citations do not equal visits, ranking, authority or endorsements. Beta availability/reporting can change. |
| Cloudflare Web Analytics | Free, optional | Aggregate pageviews/visits, referral hosts and real-user page performance | Requires owner account, installation and privacy review. Sends beacon data to Cloudflare; not a full conversion tracker. No DNS migration is required. |
| Plausible Cloud / Community Edition | Hosted subscription / free self-hosted software | Aggregate traffic and explicit action-count goals if a genuine need emerges | Paid hosted version has recurring cost; self-hosted requires maintenance, infrastructure and security. Verify provider terms before purchase or adoption. |
| GitHub Insights → Traffic | Included for an eligible repository | Repository visits, clones and popular repository content | Not visitor counts for the deployed Pages website. Do not pass these off as website analytics. |

**Decision:** start with Search Console plus Bing Webmaster Tools; these require no visitor-side analytics JavaScript. Measure real opportunities manually through existing booking and external channels. Only consider Cloudflare's Web Analytics after a documented need for page traffic or real-user performance data and authorized production launch. Avoid Google Analytics, tag managers, ad pixels, cross-site identifiers and session replay for this project. A provider's privacy-first marketing is not a substitute for reviewing its actual data collection, destinations, retention, regional requirements and current terms.

## Source audit and preview safeguards

- The currently published HTML references `site.js`; its `track` callback is explicitly a no-op.
- An unused legacy `script.js` contains an optional Umami callback. Do not reattach this legacy script.
- Existing `data-track` markers are dormant. Speaking-page markers are present even though that page currently does not load `site.js`; adding a provider alone would not deliver consistent event coverage.
- Existing local browser storage is for appearance selection. It is not a visitor ID.
- `legal.html` already discloses the disabled state of optional analytics. Keep this accurate.
- All Studio pages must retain the preview noindex policy. Remember that a public preview with noindex is not access control.
- The source guard is intentionally standalone and offline. Run `python3 scripts/analytics_preview_guard.py --self-test` and `python3 scripts/analytics_preview_guard.py` before promotion. It is a conservative scan, not a full security or privacy analysis; inspect browser network requests, including CSS and dynamically loaded resources, separately. The guard is not automatically added to the deployment workflow.

## Production-only activation checklist (NOT EXECUTED)

### 1. Search and AI visibility, with no analytics script

- Obtain owner approval for the final public domain, approved content, release and indexing.
- Use the final canonical production property. If using a shared GitHub Pages host, use the most precise URL-prefix property for production, rather than aggregating unrelated repository paths. Do not verify or submit the Studio preview as an indexable site.
- In [Search Console](https://search.google.com/search-console/), add/verify the production property by the appropriate ownership method. For a dedicated custom domain, a DNS domain property is convenient; otherwise use a production URL-prefix verification method. Never commit account credentials.
- Submit only the matching production sitemap, inspect the production homepage/press/experience/opportunities/speaking URLs, and check whether they are indexed under their intended canonical URLs. No claims of indexing until confirmed.
- In [Bing Webmaster Tools](https://www.bing.com/webmasters/), verify the same production site or import the verified Google property deliberately. Submit the matching production sitemap and inspect crawl/indexing.
- Check standard search reports and the generative AI reports in Search Console, plus Bing AI Performance if available. Do not expose private dashboards publicly.
- Wait for actual reporting data. The initial periods may be sparse or blank, especially for a new domain or a small personal portfolio.

### 2. Optional aggregate website traffic (separate approval)

- Ask whether pageviews/referrals/field performance are useful enough to justify a third-party browser request. Do not add traffic tracking if the search reports and manual opportunity counts are sufficient.
- Review Cloudflare's current terms, data handling, endpoints, hosting locations, privacy obligations and available configuration before installation. If adopted, create one provider site for the canonical production hostname. Prefer a dedicated production domain, not a shared preview hostname.
- Use the provider's current manual installation instructions. Do not use automatic injection across all subdomains or alter DNS merely to install Web Analytics. Keep every preview page uninstrumented.
- Update the production privacy notice *before* enabling any collection. Describe purpose, provider, what is sent, retention and choices; evaluate whether consent/opt-out is required for the actual deployment and audience. Where opt-in is required, no provider request may occur before consent. If the legal/privacy assessment cannot be resolved, leave the tracker disabled.
- Test network logs on production in a clean browser, confirm Studio makes no tracking requests, ensure no query strings containing personal information are collected, test blocked/declined tracking, verify every allowed page is covered exactly once, and check that performance and navigation do not regress.
- Limit dashboard access to the owner, use strong account security, prefer aggregate reports; retain month-level private rollups only as long as meaningful (proposed 12 months, reassess). Never store identifiers, passwords, tokens, analytics raw exports containing visitor data, messages or booking details in the public repository.
- To disable, remove the provider's installation and any consent/integration entrypoints from production, verify in a clean network session and update the privacy notice. Retain the static guard for Studio.

### 3. Explicit goals only if necessary later

A booking-link click is intent, not a completed booking. The existing links carry users to third-party booking, shop and social services. Do not install tracking on third-party systems, scrape appointment or visitor identities, or attempt cross-domain linkage. Count completed opportunities manually in private aggregate categories.

If the owner later approves a privacy-focused event provider, use an allowlist of fixed event names; no free text, link labels or full URLs. Treat these as click totals, not unique people. Do not enable automatic outbound-link capture that could transmit arbitrary destinations or query strings.

| Event name (proposed, not implemented) | Trigger | Why |
|---|---|---|
| `mentorship_cta` | Explicit mentorship call-to-action | Relevant outreach intent |
| `hiring_cta` | Explicit early-career role call-to-action | Hiring interest |
| `casting_cta` | Explicit audition call-to-action | Creative interest |
| `media_cta` | Interview or speaking call-to-action | Media intent |
| `research_cta` | Fact-check/research call-to-action | Documentation interest |
| `media_kit_download` | Explicit download action | Use of public kit |

Do not collect text entered in forms, email addresses, names, search terms typed into the archive, raw referrer paths, full query strings or fragments, timestamps tied to individual visitors, precise location, fingerprinting, persistent IDs, session replay or audience demographics. Do not attempt to infer who visited from traffic sources. Existing generic section-view and menu-toggle hooks are unnecessary; keep them disabled rather than creating a behavioral profile. If a vetted provider cannot implement the proposed rules, omit the custom events.

## 28-day review template (private owner document, not live data)

Use the same exact 28-day windows and compare with the preceding 28 days. Review indexing after authorized launch; review performance monthly. Enter **N/A** rather than zero when a dashboard or metric is not available. Keep only aggregate counts and actions.

| KPI | Source | Current 28 days | Previous 28 days | Decision |
|---|---|---|---|---|
| Google search impressions / clicks / CTR | GSC Search performance | N/A | N/A | Check query and relevant landing-page themes |
| Google generative AI impressions | GSC generative AI report | N/A | N/A | Check cited/linked page topics without adding to total Search |
| Bing web impressions / clicks / CTR | Bing Search Performance | N/A | N/A | Review query-page alignment |
| AI citations / cited pages | Bing AI Performance | N/A | N/A | Review page accuracy, clarity, source links; not ranking |
| Indexed approved URLs / eligible URLs | GSC + Bing separately | N/A | N/A | Diagnose canonical or crawl issues |
| Website visits / pageviews | Optional Cloudflare dashboard | N/A | N/A | Check high-level page/referral trends only |
| Real-user LCP / INP / CLS | GSC field report or consent-reviewed RUM | N/A | N/A | Prioritize mobile problems; field data may be unavailable at low traffic |
| Approved CTA counts | Optional vetted event provider | N/A | N/A | Clarify conversion path, not user identity |
| Qualified incoming opportunities | Private manual tally | N/A | N/A | Track outcomes by category only: mentoring, hiring, casting, media/speaking, research |
| Confirmed meetings (all channels) | Private manual tally | N/A | N/A | Check if outreach is yielding real outcomes |

Definitions: CTR = clicks / impressions when denominator is positive. Search clicks, AI citations, website visits and confirmed meetings have different denominators and must not be added together. Don't claim that a click led to a meeting without a voluntarily supplied source; do not calculate a conversion rate by mixing unrelated data sources. Avoid small-segment breakdowns that could identify individuals. A private review may note broad, legitimate query themes, e.g. entrepreneurship, youth leadership and media; do not publish rare query strings that may contain personal information.

First 28 days establish the baseline; do not promise traffic, AI citations, knowledge-panel placement or a fixed number of bookings. Every review ends with one content correction, one performance action, or one discoverability experiment if the evidence supports it. Success means qualified opportunities and accurate public information, not just vanity metrics.

## References

- [Google Search Console getting started](https://developers.google.com/search/docs/monitor-debug/search-console-start)
- [Google Search performance report](https://support.google.com/webmasters/answer/7576553)
- [Google dedicated Search generative AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports) and [December 2026 insights update](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)
- [Bing Webmaster Tools onboarding](https://blogs.bing.com/webmaster/2025/6/Start-Using-Bing-Webmaster-Tools-to-Improve-Your-Site-Visibility/)
- [Bing Search performance](https://www.bing.com/webmasters/help/search-performance-c680da36)
- [Bing AI Performance public preview](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
- [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/), [setup](https://developers.cloudflare.com/web-analytics/get-started/), [collection and destinations](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/), [dimensions](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/), [limits](https://developers.cloudflare.com/web-analytics/limits/)
- [Plausible hosted plans](https://plausible.io/docs/subscription-plans), [custom goals](https://plausible.io/docs/custom-event-goals), [self-hosting tradeoffs](https://plausible.io/when-not-to-use-plausible)
- [GitHub repository Traffic](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository)
- [Office of the Privacy Commissioner of Canada: fair information principles](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/p_principle/), [meaningful consent](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/p_principle/principles/p_consent/)

The legal/privacy references inform the privacy-by-design approach; applicable rules must be evaluated for the final configuration and audience, not assumed from a provider's promotional claims.
