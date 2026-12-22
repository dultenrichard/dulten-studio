# Studio SEO, GEO and AI search — release preparation

**This is not release authorization.** The public preview must keep `noindex,nofollow` on every HTML page. Do not submit preview pages to indexing services, publish a preview sitemap, or apply the launch procedure to Studio. Use a separately approved release artifact for production.

## Read-only route inventory

Run from a Studio checkout:

```sh
python3 scripts/seo_release_check.py
python3 scripts/seo_release_check.py --route-report
python3 scripts/seo_release_check.py --draft-sitemap https://example.com/ > /tmp/sitemap-proposed.xml
```

The audit checks every source HTML route, including nested routes, for preview protection, JSON-LD syntax, metadata, stable entity references and static internal anchor reachability. Existing core content checks are required; broader staged metadata findings remain warnings for editorial review. The route report identifies classifications and inbound links from distinct nonredirect HTML pages. These are source checks, not a live crawl, Google indexing audit or ranking forecast.

The draft sitemap is a deliberately limited allowlist of 12 proposed first-wave pages. It only prints to stdout, never modifies Studio or production, refuses the preview URL as a production base, and excludes redirects, utilities, media kit and interest pages until separately approved. The example.com URL above is a placeholder. No invented dates, priority or change-frequency hints are included.

### Route classification and search intent

| Class | Routes | Release decision |
| --- | --- | --- |
| Proposed core | /, experience.html, projects.html, opportunities.html, perspectives.html, press.html, speaking.html, cadet-leadership.html, leadership-without-title.html, bring-back-cadets-lessons.html, accessible-institutions.html, nothingness.html | Initial sitemap proposal, subject to approval of the site and content |
| Editorial review | media-kit/, interests/art.html, interests/body-mind.html, interests/exploration.html, interests/music.html, interests/nature.html, interests/philosophy.html, interests/politics.html, interests/rugby.html | Review source and permissions, distinct usefulness, page descriptions and inbound links before sitemap inclusion |
| Utility | 404.html, legal.html, newsletter.html, shop.html | Separately assess whether the utility content should be indexed; 404 stays excluded |
| Redirect aliases | 2019–2026.html, editorial.html, media.html, collection/ | Map legacy routes to the closest relevant destination; do not add all aliases as separate search results |

For a personal, exploratory brand, preserve the broad home-page identity. Use purpose-built destinations rather than trying to make the homepage rank for every audience. The experience archive and opportunities page support employers and mentors; press, media kit and speaking support journalists, research and invitations; projects explain independent interests and work; writing and interest pages express original perspectives. A page should have an actual purpose, useful visible content and descriptive anchor links before it is a search candidate.

Keep author identity consistent: one publicly used name, a stable Person identifier and website URL across ProfilePage, Article, author and about entities. Distinguish the preview page URL from the stable public identity. Use normal HTML navigation and direct links to useful destinations. Maintain distinct headings and metadata for overlapping topics instead of manufacturing near-duplicate pages. Revisit the sparse inbound-link destinations as the content develops.

## Release gate — do not execute without explicit authorization

1. Choose the permanent canonical HTTPS origin and confirm DNS, HTTPS, ownership and redirection. Preserve existing production verification and crawler configuration. Freeze the approved Studio commit and prepare a separate, reversible release branch or artifact. Compare existing production routes to the proposed release, including old sponsor and collection routes. Avoid blindly overwriting the production folder or blanket-redirecting removed routes to the homepage.
2. In the release artifact only, remove preview robots directives from approved public pages; keep (or separately protect) nonpublic, unfinished, duplicate and utility content as appropriate. Set each canonical and Open Graph URL to its permanent public URL, including trailing-slash directory routes. Update site-local schema fields, source/author URL references, media metadata, feeds, sitemap and internal links together; preserve genuine external citations and social links.
3. Retain correct schema semantics: ProfilePage with Person mainEntity on a personal homepage, Article on essays, WebPage/CollectionPage on resource collections, and citations for third-party material. Add truthful, visible, confirmed information only. Do not create keyword lists, false dates, fabricated claims, synthetic proof or markup that differs from the visible page. Validate syntax and use applicable schema tools; structured data does not guarantee an enhanced search result.
4. Review the proposed sitemap allowlist against the approved publishing set. Verify each listed final destination is HTTPS, HTTP 200, public, self-canonical, indexable and not a redirect; no anchors or duplicate URLs. Consider genuinely useful media kit and secondary pages at this stage. Do not infer public indexing permission solely from sitemap inclusion or exclusion. Use real updated dates if needed; do not manufacture them.
5. Verify social sharing metadata (titles, descriptions, image URL, image alt and permissions), media coverage attribution, feed URLs, accessible navigation and all calls to action. Run source, browser, accessibility, layout and performance checks; preview deployments continue to require noindex,nofollow until explicit launch approval.
6. Validate the *actual origin-root* robots.txt, not just the file present in the project repository. Address legacy route mapping and retain verified crawler policy. Compare final response headers and HTML on the release host. Request user approval before publishing.
7. Only following separately approved production deployment, submit the approved sitemap to Search Console and Bing Webmaster Tools, check URL inspection/canonical/indexing signals, and request indexing of priority approved pages. Track indexing, discoverability, referral traffic and genuine enquiries. Indexing, ranking, rich search results and AI citations remain non-guaranteed.

## Origin-root robots and preview protection

The Robots Exclusion Protocol checks the top-level robots.txt for an origin (scheme/host/port); the project-level files at /dulten-studio/robots.txt or /dultenrichard/robots.txt are not an independent origin-root policy. A custom domain with these pages at its root may have a different effective policy. Never assume that a repository robots.txt is the active policy on a shared GitHub Pages host. Verify the actual root URL after launch authorization, before relying on its directives.

Maintain Studio page-level noindex,nofollow. Do not block search-engine crawl access in a way that prevents the crawler from seeing the noindex directive. Robots directives are not privacy or access control: public HTML, TXT downloads, images, code, and rendered documentation may be accessed or indexed separately depending on the host/crawler. The HTML audit cannot certify that every non-HTML asset or generated document is excluded from search. Do not deploy private content; confirm appropriate access control or supported HTTP headers where exclusion is necessary.

Preserve existing search-vs-training preferences unless the owner chooses otherwise. OpenAI documents that OAI-SearchBot controls search discovery separately from GPTBot training. Google's generative search uses its core search index and related controls. Consider search visibility and training separately, never assume indiscriminately allowing bots improves discoverability.

## Generative discoverability and content quality

Create helpful, specific, original and accessible content grounded in supported facts and genuine references. Keep people, organizations, dates and roles consistent with visible text and maintain the distinction between original writing and independent reporting. Do not add unsupported claims, made-up dates, hidden AI-directed copy or artificial authority signals. Clear page-purpose, crawlable internal navigation, a stable identity and credible first-party information are useful across conventional and AI-assisted search. Do not create extra machine-targeted files solely because a vendor claims they are required.

Monitor branded queries and realistic opportunity-intent queries over time following launch, source/referral traffic, relevant impressions, and contact actions. Do not claim evidence of public search visibility, AI citations or knowledge-panel eligibility until independently observed.

Official references:
- https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec
- https://developers.google.com/search/docs/crawling-indexing/block-indexing
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- https://developers.openai.com/api/docs/bots

## Production audit lessons — 2026-12-21

Production source has indexable homepage metadata, an 11-URL sitemap and established Person/ProfilePage/WebSite identifiers, but live HTTP status and Google indexing were not verified. Preserve the stable public Person ID and verified independent references during migration. Compare existing sitemap URLs individually, including sponsor/mobile.html, sponsor/ and collection/, against the release route map; avoid losing valid inbound links. Do not treat source configuration as evidence of indexing.

Before release, verify Search Console URL-prefix ownership, actual URL inspection results, Google-selected canonical, sitemap processing, and Bing indexing. Record live HTTP status, redirects, X-Robots-Tag, root robots.txt, rendered HTML, and mobile performance. Preserve verification files or tags. Establish a baseline for branded name searches and relevant opportunity queries; repeat after release. No fabricated ranking or indexing claims.

The production portrait metadata asserts photographer and copyright ownership; confirm actual rights before carrying it into Studio or release. Audit all image schema, social previews, sitemap images and downloadable media. Preserve independent reporting as evidence, not as proof of causation or endorsement. The approved broader identity should be reflected consistently in visible copy, title, description, social metadata and Person description, without keyword stuffing. Review the newly expanded interest pages for distinct value and permissions before adding them to the release sitemap.

## International search and AI benchmark — December 21, 2026

See [Search and AI visibility benchmark](ai-visibility-benchmark.md) for the owner-observed India search, query matrix, evidence requirements and production launch follow-through. The result showed discoverability for the short name, but the AI Overview addressed a different meaning of the word. Treat these as separate success measures.

The stronger identity and source regression gate is `python3 scripts/ai_discovery_check.py`, now included in Studio CI. Verify it before release together with existing audits. This checks the source of proposed content; it cannot establish live search rankings or citations. All Studio pages remain noindex,nofollow.

## Studio v1 promotion

Use the [Studio v1 promotion plan](../release/studio-v1-release.md) for the production migration, route preservation, rollback and subsequent Studio development. See the updated [non-branded discovery baseline](ai-visibility-benchmark.md#non-branded-discovery-baseline--december-22-2026) for follow-up measurement. The preview must remain noindex; no production promotion is authorized by this documentation.
