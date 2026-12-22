# Search and AI visibility benchmark

This is a repeatable audit for the **production** website, not permission to publish or index Studio. Studio remains a noindex preview. Compare actual observations against the baseline; do not report inferred rankings, entity recognition or AI citations as facts.

## Baseline: December 21, 2026

The owner recorded a Google mobile search for `dulten`, with Google reporting results for India based on IP address and personalisation disabled.

- The production homepage appeared among the initial organic results, with a portrait thumbnail.
- The image pack showed an image from the official website in its second position.
- Google displayed the site label “GitHub Pages documentation” and an older biography/title about youth advocacy and public service.
- Google offered a spelling correction to “dulton.” The AI Overview interpreted the short name as a reference to Bavarian and Austrian fairs; it did **not** describe Dulten Richard.
- This is one observed query and region, not an independent rank-tracking measurement. No result was established for other regions, queries or AI systems.

## Priority fixes

1. Establish Dulten Richard as the public identity and Dulten as an alternate name. Keep one Person identifier across the approved site, with the actual personal website and established personal social profiles.
2. Carry the current broad personal branding into the approved production homepage title, description, visible introduction and structured data together. Retain leadership, entrepreneurship and service as evidenced experience, not the entire identity.
3. Use specific, human-readable page descriptions and headings. Link the biography, experience, projects, speaking, writing and media pages directly from relevant content. Independent media links are citations, **not** alternate identity profiles or endorsements.
4. Google site names are supported at domain/subdomain level, not at project subdirectory level. Studio's WebSite name and og:site_name are prepared, but they cannot reliably replace the host-level label for a GitHub Pages project path. Choose an approved dedicated production domain or legitimate dedicated root homepage; verify ownership and redirects before moving. Do not claim a site-name fix until observed in search.
5. Create an approved, indexable, self-canonical production release with a valid sitemap and origin-root robots policy. Verify Google/Bing crawling and actual URL status. For eligible pages consider large-image previews if image rights are confirmed; retain existing credits and do not imply image licensing.
6. Keep search discovery and model training separate. Verify the actual origin-root robots.txt before launch. Preserve owner decisions about GPTBot and other training crawlers. If the owner wants ChatGPT search visibility, verify OAI-SearchBot is permitted on approved public pages. Do not indiscriminately open the preview or private content.

## Repeatable query set

Run neutral queries without supplying the desired biography to the AI. Use a fresh context and report whether search/browsing was enabled; a model's memory-only answer is not comparable to a sourced search response. Never add synthetic claims to the website merely to match a query.

| Query | Intent | Evidence to check |
| --- | --- | --- |
| Dulten | Short-name disambiguation | Is the person a result? Are festivals still dominant? |
| Dulten Richard | Exact public name | Official production website; actual social profiles; correct title and site label |
| Who is Dulten Richard? | Entity answer | Correct broad identity; explicitly sourced biography and public projects |
| Dulten Richard Bring Back Cadets | Project identity | Project page and original independent reporting, with accurate role and date |
| Dulten Richard public speaking | Invitations | Speaking page, actual experiences and appropriate contact link |
| Dulten Richard entrepreneurship | Business and mentoring | Projects and opportunities; do not invent revenue or ventures |
| Dulten Richard philosophy and writing | Original work | Writing archive and attributed essays |
| young Canadian entrepreneur looking for mentorship | Discovery without a name | Any legitimately relevant opportunity-page match; no expectation of ranking |
| young Canadian speaker on leadership and youth service | Talent discovery | Relevant speaking page, not a claim of professional accreditation |

## Measurement

- In classic search, record query, search provider, country/locale, language, personalisation setting, date, device, exact ranking only if directly observable, displayed title/site label, URL and image presence.
- In Google AI Overviews / AI Mode, ChatGPT search, and other publicly available answer engines such as Bing/Copilot and Perplexity, record whether an actual answer was produced, whether the person was identified correctly, citations and target URLs, and unsupported claims. If a provider or regional variant cannot be tested, record “not tested.” Do not infer an AI answer from ordinary web results.
- Use Canada, US, UK and India as comparison markets when the actual regional controls or verified test environments are available. Do not use a fabricated location or treat a generic web-search tool as a country-specific Google SERP.
- Separate site inclusion, citation frequency, fact accuracy, source validity and opportunity-query discovery. A positive result can vary by query and over time; there is no fixed universal AI ranking.
- Where authorized access exists, use Search Console and Bing Webmaster Tools to record impressions, clicks, index status, selected canonical and sitemap health. Track meaningful referrals and real enquiries separately. Report inaccessible dashboards as unverified.
- Maintain an observation log with before/after dates and evidence. Investigate stale descriptions or incorrect AI answers via source text and official feedback channels; never manufacture independent coverage or push search-engine submissions for preview pages.

## Technical and content readiness

Run `python3 scripts/seo_release_check.py` and `python3 scripts/ai_discovery_check.py`. The second check verifies public name, stable entity references, unique primary page schema, matching social metadata, visible homepage identity, citation links and the distinction between social profiles and press sources. Passing both is a **source-level** readiness signal only.

Google's AI search features use its core indexed content: there is no special AI schema or required llms.txt file. Human-facing static HTML, useful original writing, accurate facts and sources matter more. An optional machine-readable text index for a documented consumer may be evaluated at release if it adds real value, but it must never expose private or draft information. No such public index has been added to Studio.

Reference documentation:
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality
- https://developers.google.com/search/docs/appearance/site-names
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.openai.com/api/docs/bots

## Non-branded discovery baseline — December 22, 2026

A public-web search sample of 23 opportunity and identity searches (17 primary queries and six alternate queries) was taken before the Studio v1 release. The searches did not use Dulten's name. Broad searches for Canadian students, emerging entrepreneurs, young leaders, local creators and people to collaborate with did not surface a verified relevant result in the returned sample. The narrow query `Brockville young leader cadet funding campaign` surfaced independent Brockville Daily coverage involving Dulten. This is a limited search sample, not an exhaustive assessment of Google rankings, search volume or all engines and locations.

The separately observed exact-name Google test surfaced the personal site; prior naming variants and older positioning remain present in search results. Non-branded discovery is the larger opportunity, especially where existing experience and third-party coverage establish relevance.

Recheck these realistic query themes after an approved release:

| Audience | Representative queries |
| --- | --- |
| Journalists and event organizers | Brockville student leadership speaker; Ontario student community service interview; Brockville cadet funding campaign |
| Mentors and employers | Eastern Ontario emerging entrepreneur; student leadership and entrepreneurship Brockville; Canadian student creative projects |
| Creators and collaborators | Brockville independent creator; Canadian student writing and visual storytelling; Eastern Ontario creative collaboration |
| Broader discovery | Canadian student leader; young entrepreneur Canada; emerging Canadian creator |

Start with local and topic-specific long-tail searches, then compare regional and national visibility. Record actual result URL, result type, date, query, engine, locale and personalization state where known. Only treat genuine impressions, clicks, relevant referrals and enquiries as measurable outcomes. Keep any future British Columbia positioning separate from current experience and location; do not imply established local activity there. Do not use age, school, precise location, private details, unverified credentials or keyword-only landing pages to manufacture relevance. The upgraded Studio pages remain a noindex preview until the owner approves a separate production deployment.
