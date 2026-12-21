# SEO / GEO / AI search — release preparation

Audit of Studio main as of 2026-12-20. **This is a preparation document, not release authorization.** Studio remains a public demonstration with noindex on every HTML page. Never remove those directives from Studio, submit a Studio URL to indexing services, or copy the preview robots file into production.

## Verified baseline

- The 27 HTML files in the preview have noindex. All 12 recommended public pages have one matching preview canonical and Open Graph URL, a unique title, nonempty description, syntactically valid JSON-LD, and are not refresh redirects.
- The front page targets the independent entrepreneur/speaker identity; the Work with Me page covers mentorship, early-career talent, casting, media, and research. Experience records and the press page give the audience concrete evidence and named sources.
- Remaining metadata warnings: cadet-leadership.html and leadership-without-title.html both use "Essay by Dulten Richard."; leadership-without-title.html lacks og:image. Give each essay a unique summary based on its actual content; use a relevant approved image on the latter. Review social metadata consistency on all pages, especially social image host and alt text, not just the allowlist.
- Studio feed.xml references Studio URLs and calls itself a demo. Rewrite these only in the separately approved production release artifact. Preview must keep the demo references.
- Existing production repository has its own live sitemap, crawler preferences, verification file, and sponsor/ and collection/ routes. Preserve it unchanged until release authorization. In particular, never blindly replace production with the Studio folder; retirement or remapping of existing URLs requires a separate URL migration review.

## Read-only tool

From a Studio checkout:

```sh
python3 scripts/seo_release_check.py
python3 scripts/seo_release_check.py --draft-sitemap https://example.com/ > /tmp/sitemap-proposed.xml
```

The tool checks the HTML sources and prints a **proposed** sitemap to stdout, using a deliberately explicit allowlist of 12 pages. It will fail on missing preview noindex, inconsistent preview canonical/OG URLs on candidate pages, malformed JSON-LD, duplicate titles, missing candidate descriptions, or a preview sitemap declaration. It rejects the Studio URL as a production sitemap base and never updates a file, connects to indexing services, or deploys anything. The example.com URL above is only a placeholder; obtain approval for the real canonical domain before choosing a real release base. No made-up lastmod, change frequency or priority values are emitted.

### Proposed search-facing URL map

| Future page | User intent addressed | Evidence and content |
| --- | --- | --- |
| / | Dulten Richard; young Canadian entrepreneur and speaker | Consistent biography, first-person introduction, verified links |
| experience.html | Young Canadian leader; youth leadership experience | Dated roles, awards, service, speaking engagements |
| projects.html | Young entrepreneurship; public service initiatives | A Perspective and Bring Back Cadets |
| opportunities.html | Mentor a young entrepreneur; hire emerging talent; casting calls | Specific collaboration invitations and contact methods |
| press.html | News about Dulten Richard; biography; journalists and research | Dated coverage, source links, public biography |
| speaking.html | Youth leadership speaker Canada | Specific talk topics and request process |
| perspectives.html | Leadership and service essays by Dulten Richard | Writing collection |
| cadet-leadership.html | Cadet leadership responsibility | First-person essay |
| leadership-without-title.html | Leadership without a formal title | First-person essay |
| bring-back-cadets-lessons.html | Lessons from youth advocacy | Campaign reflection linked to sourced coverage |
| accessible-institutions.html | Youth access to institutions | First-person reflections |
| nothingness.html | Research interests, philosophy and writing | Clearly labeled exploratory essay |

Keep 404.html and true redirect/alias URLs out of a sitemap. The date aliases 2019–2026, editorial.html, media.html, and collection/index.html currently redirect. Do not add all aliases as separate search results. Newsletter, shop, and legal pages are deliberately excluded from the proposed first-wave sitemap pending editorial and product review; neither omission nor inclusion alone controls indexing. Existing sponsor and collection URLs need explicit decisions before changing them.

## Release gate — not to be run until the user authorizes production

1. Decide the permanent canonical HTTPS origin (custom domain or current production origin). Establish DNS, HTTPS, account ownership, and redirect strategy; keep old URLs usable and map any moved or consolidated pages to the closest relevant destination. Retain existing Google verification files and avoid cross-domain conflicts.
2. Freeze an approved Studio commit and create a separate release branch/artifact. Preserve the Studio preview and its noindex. Compare old production URLs, content, assets, feed, sitemap, and crawler rules against the release artifact. Validate migrated route and image availability. Do not blanket-redirect removed routes to the homepage. Where hosting cannot provide a real server redirect, use a well-defined fallback and a canonical target appropriate to that content.
3. For approved substantive pages in the release artifact, remove preview noindex/nofollow and set each canonical and og:url to the permanent public URL. Keep genuinely private, unfinished, duplicate/redirect and 404 pages excluded from index candidates. Rewrite site-local schema URL fields, image references, relatedLink, author website, and feeds coherently; preserve real third-party citation URLs and social profiles. Choose one stable Person @id (e.g. permanent home URL + #person) and use it consistently.
4. Preserve schema semantics: a ProfilePage with Person mainEntity, article types for authored essays, and real source/citation links for externally published press. Only add verifiable facts supported by visible text. Do not label an aspiration as an achievement, claim endorsement, fabricate publication dates, create false awards or credentials, or make self-authored copy look like independent reporting. Validate markup with Schema Markup Validator and relevant Rich Results Test; schema is not a ranking guarantee.
5. Generate the draft sitemap from this tool, then verify each approved target returns HTTP 200, is the intended self-canonical indexable page, has HTTPS, and is not a redirect. Review any additional legacy routes the publication requires. Publish an absolute production sitemap only in the release artifact; fix feed URLs, demo labels, OG images and social sharing. Confirm one descriptive title and H1 for each canonical page.
6. Robots rules should reflect the user's actual crawler preference. Existing production intentionally separates search discovery from training; preserve that preference unless the user changes it. OpenAI documents that OAI-SearchBot (search) and GPTBot (training) are independent. Google's generative-search eligibility depends on search indexing; do not assume that permitting training crawlers improves search placement. Robots.txt normally applies at the origin root, not arbitrary project subpaths: GitHub Pages project-level robots.txt may not govern crawlers at the host root. Confirm actual root policy before relying on it, and maintain page-level noindex for the preview.
7. Run the existing local audit, JavaScript syntax check, expanded browser test set, accessibility/keyboard checks and Lighthouse audit. Verify HTTP results on a controlled review deployment that remains noindex. Independently test mobile, share previews, all calls to action, and the production assets. Require user approval to publish.
8. After separately authorized release, verify robots.txt and sitemap on the real origin, submit the approved sitemap to Search Console and Bing Webmaster Tools, inspect canonical/indexing status, and request indexing of the priority public pages. This is a discovery nudge, not a guarantee of indexing or ranking.

## GEO / AI answer discoverability

Use consistent, visible names, dates, organization names, roles, attribution, links to independent sources, and clear summaries that answer genuine visitor questions. Make each page usable without JavaScript-generated core content. Keep the public name "Dulten Richard"; avoid exposing personal information or suggesting unearned notability. Prefer source-backed profiles, original writing, and accessible internal navigation to keyword stuffing, hidden AI-targeted copy, speculative biographies, or fake press. A dedicated AI optimization file or prompt manipulation is not required to make content indexable. Review consent before adding personal media or publishing a headshot.

Measure brand-name search impressions, non-brand intent impressions (mentorship, entrepreneurship, public speaking, acting), discovery from referrals, engagement with press and opportunities, and genuine enquiries. Monitor both branded and relevant non-branded queries over time after launch. AI engine citations and knowledge panels cannot be guaranteed and should not be reported as achieved until independently observed.

Official references:
- Google Search Central — block index with noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
- Google Search Central — sitemap construction: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google Search Central — profile page structured data: https://developers.google.com/search/docs/appearance/structured-data/profile-page
- Google Search Central — optimizing for generative AI features: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google Search Central — generative AI controls: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- OpenAI crawler documentation: https://developers.openai.com/api/docs/bots
