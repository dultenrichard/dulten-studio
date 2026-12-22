# Custom domain — launch checklist (planning only)

Status: researched 2026-12-20. Nothing has been purchased, configured, or deployed by this checklist. Studio is a public, non-indexed preview; do not enable indexing, add a CNAME file, change GitHub Pages settings, or configure DNS here. A production migration requires explicit approval.

## Choose and register the domain

- Choose a memorable domain consistent with the public name and intended audience. An international primary extension and an optional Canadian counterpart may be useful; redirect any secondary domain to the chosen canonical domain. Keep the exact candidate names private until registration is secured.
- Treat either name as a candidate, not an availability result: verify current registration/availability through an actual registrar at purchase time, using ICANN Lookup for .com and CIRA's WHOIS lookup for .ca as supplementary checks. Avoid premium-priced alternatives, extra hosting bundles, hyphens, and changing names purely to target keywords.
- CIRA requires Canadian citizen and permanent resident individual registrants to have reached the age of majority in their province or territory. Registrars may also have their own minimum-age terms. Check current eligibility and registrar terms before registration.
- Compare annual renewal, taxes, currency, transfer, DNS management, privacy, and 2FA instead of first-year discounts. CIRA quotes a typical CAD $10–20/year for .ca. As one Canadian price benchmark, Astral Internet quotes CAD $19.95/year for .ca and $22.95/year for .com at registration and renewal (CAD $42.90 combined before applicable taxes). Actual checkout prices/availability may change.
- Register in the owner's own eligible account; keep contact details accurate, confirm WHOIS/RDAP privacy, turn on MFA and auto-renew, enable registrar lock, and retain recovery codes securely outside the repository. Individual .ca registrations receive free public WHOIS privacy from CIRA. For .com, verify the chosen registrar's privacy policy.
- Do not buy separate web hosting or TLS merely for this domain: public GitHub Pages can supply both the static site and HTTPS. Branded email is optional and is a separate configuration/cost.

## Production migration checklist — after approval only

- [ ] Decide one canonical hostname, e.g. the approved apex hostname if registered. Inventory old production URLs, legacy paths, external assets/downloads, and intended destinations; keep existing path meanings.
- [ ] Verify the domain in GitHub personal account Settings → Pages using the generated TXT record (normally `_github-pages-challenge-dultenrichard` under the chosen domain). Preserve this record and confirm verification.
- [ ] In the **production** repository Settings → Pages, add the approved custom domain **before** pointing web DNS to GitHub. For branch-based publishing GitHub creates a CNAME file; preserve it during later deployment. For Actions-based publishing, Pages settings govern the domain.
- [ ] At the DNS provider, configure the chosen apex and www. GitHub currently documents the following apex A targets:

| Type | Host | Target |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | dultenrichard.github.io |

Optional: add all four IPv6 AAAA targets from GitHub's current official documentation. Instead of apex A records, a supported ALIAS/ANAME pointing to `dultenrichard.github.io` can be used. Do not configure conflicting default records or wildcard DNS, and do not point www at a repository path. Leave unrelated TXT/MX records intact. If selecting a secondary domain, arrange HTTPS-capable permanent redirects separately; do not publish duplicate indexed copies.

- [ ] Wait for DNS and certificate provisioning (can take 24 hours); check the DNS results, enable Enforce HTTPS in Pages, and verify the apex and www redirect to the single canonical hostname without mixed content.
- [ ] Prepare all production canonical links, Open Graph URLs/images, structured-data identifiers and URLs, feed URLs, sitemap entries, internal links, and verification files for the canonical new origin. Preserve one stable person identity; no unapproved name, biography, or claim changes.
- [ ] Verify redirects from representative old production URLs to their corresponding new URLs, including their status, path and fragment behavior. Prefer permanent redirects; do not assume GitHub Pages automatically preserves every path or can emit arbitrary redirect codes. Fix unmapped/content-consolidation cases before launch.
- [ ] Remove `noindex` **only on approved production indexable pages**, leaving Studio preview's noindex protection untouched, and confirm production robots.txt permits crawl access.
- [ ] Verify old and new properties in Google Search Console, submit the fresh sitemap, and use Change of Address only when the verified old property qualifies. Check a representative URL with URL Inspection; monitor errors, indexing, referrals and rankings.
- [ ] Keep old-to-new redirects indefinitely where possible (at least one year), update owned social/profile links, and ask important referring sites to update links, only with prior approval. Search visibility can fluctuate during a site move.
- [ ] If rollback is needed, restore the known-good production origin/configuration; avoid leaving DNS pointed at an unclaimed Pages domain.

## References

- CIRA [Canadian Presence Requirements for Registrants](https://www.cira.ca/en/resources/documents/domains/canadian-presence-requirements-registrants/) and [typical domain costs](https://www.cira.ca/en/resources/news/domains/how-much-does-a-ca-domain-cost/)
- CIRA [individual registration privacy](https://www.cira.ca/en/resources/news/domains/domain-registration-tips-cira-whois-privacy/)
- [ICANN Registration Data Lookup](https://lookup.icann.org/)
- [Astral Internet domain pricing](https://www.astralinternet.com/en/domain-name/) and [Rebel terms, section 16.5](https://www.rebel.com/en/legal/terms-conditions)
- GitHub [domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and [custom domain configuration](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- Google Search Central [site moves with URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

## Search site-name limitation — December 21, 2026

Google's site-name feature recognizes domain and subdomain roots, not project subdirectories such as `/dultenrichard/`. The observed India search displayed a GitHub Pages label even though the production result itself named Dulten Richard. Keep the prepared WebSite and Open Graph identity metadata, but prioritize a dedicated approved root site for stronger site-name eligibility. If moving origins, use the existing migration procedures above and verify actual search appearance after recrawling. Google selects the displayed name automatically: a custom domain and correct metadata are not a guarantee.

Official reference: https://developers.google.com/search/docs/appearance/site-names
