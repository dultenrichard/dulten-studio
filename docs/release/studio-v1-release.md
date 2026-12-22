# Studio v1: production promotion plan

Status: updated preview; production promotion requires separate owner approval. Studio remains a public noindex preview, not a private workspace.

## Release purpose

Replace the existing portfolio with a stronger, consistent public identity and genuinely useful entry points for mentors, employers, journalists, event organizers and creative collaborators. The core pages explain demonstrated experience, early-stage projects, independent coverage, writing and speaking interests. Keep Dulten Richard as the public identity. Distinguish invitations, interests, work in development and evidenced achievements. Do not present British Columbia as a current work base or invent experience or endorsements.

## Preserve before promotion

Production baseline at planning time: `dultenrichard/dultenrichard` main commit `1f38d3f21b547c61c9e3705f421e06932045faae`. Studio baseline before this update: `5bb0e52b5d1bd99600d6d7e52d1b756912b053d8`. Recheck both refs at release time. Keep a rollback ref and use a reviewed promotion commit/PR; do not replace the entire production tree blindly.

Compare each production route and inbound link against the release route map. Preserve or deliberately migrate:

- Google verification file `google440832d678fb4ec5.html`, stable identity IDs and verified external citations.
- Production sitemap, robots policy and host behavior; existing legacy routes, including collection and sponsor pages.
- `sponsor/index.html`, `sponsor/mobile.html`, and `sponsor/inventory.json`.
- Existing production-only assets, provenance, source data and auditing/performance workflows: `assets/bio-long.txt`, `assets/bio-short.txt`, `assets/cadets.webp`, `assets/image-provenance.json`, `assets/remembrance.webp`, `assets/sunset.webp`, `assets/ted-ed.webp`, `sources.json`, `scripts/site_audit.py`, `.github/workflows/site-health.yml`, and `lighthouserc.cjs`. Check references, consent and rights before reuse.

## Release gates

1. Review the actual preview on desktop and mobile, check all claims and confirm rights/permission for every public-facing image and other asset. Avoid publishing private information; noindex is not access control. Confirm the final production hostname and canonical URL convention; don't change domains provisionally.
2. Create a promotion branch from current production; port the approved Studio content and styles while retaining required production-only paths. Establish a rollback point. Inspect every changed/removed path and route.
3. Change preview URL references to the approved production base where appropriate: canonical URLs, schema URL/IDs, OG/Twitter assets, internal links and redirects. Keep the existing stable public Person identity ID where appropriate. Do not link indexable pages to preview canonical URLs. Keep preview isolated from the production index.
4. Remove noindex/nofollow for approved production content only; preserve exclusion on utility, private or unapproved routes as appropriate. Generate and validate the production sitemap of canonical indexable URLs and check the effective origin-root robots rules. Preserve search versus training preferences. Keep Studio itself noindex.
5. Run HTML/link/metadata/JSON-LD audits, responsive browser smoke tests, accessibility checks, analytics and existing production checks. Verify real deployment configuration, page status, redirects, canonical tags, headers, images and navigation. Compare preview and production route coverage.
6. Present the final promotion diff, canonical hostname, known limitations and rollback plan to the owner; publish only after explicit approval.
7. Once approved production is live, validate Google/Bing ownership, inspect live URLs and submit the actual sitemap. Request indexing of priority pages when appropriate. Track branded and non-branded searches and actual impressions, clicks and enquiries. Indexing or ranking within 48 hours is not guaranteed.

## Studio after v1

Freeze a reviewed v1 snapshot at promotion. Continue experimental design and new features in a separate Studio version/branch, retaining a noindex preview and regression tests. Do not automatically deploy experiments to production. Prioritize genuinely useful editorial work, accessible visual storytelling, clear collaboration paths and measured search performance rather than artificial keyword pages.
