# Preview deployment and migration
Based on production main commit 128acc0, not the former demo. Do not merge until reviewed.

- Current preview preserves production HTML and assets. New pages are noindex. Existing inherited pages must also receive noindex or an X-Robots-Tag before a public preview deployment. Disable inherited Umami scripts throughout preview.
- Move production to Cloudflare Pages or Workers before commercial API integration. Keep GitHub source and use a separate preview deployment. Configure host-level preview access controls.
- Choose canonical domain dultenrichard.ca after registration/verification; use dult3n.link for redirects if controlled. Map every old URL, including .html and year anchors, to its equivalent. Keep old GitHub pages with matching canonical and redirect fallbacks where HTTP redirects unavailable. Update sitemap, RSS, OG, schema IDs, Search Console and Bing after cutover.
- Newsletter: configure Brevo double opt-in and consent evidence, mailing address, unsubscribe, authenticated sending domain SPF DKIM DMARC. Use server-side API keys only. Open tracking is optional and imperfect; do not claim actual reading. Form currently collects nothing.
- Analytics: retain existing Umami account if desired; GA4, Clarity and Meta Pixel only after consent and configured IDs. Never send email addresses or form contents to analytics. Implement consent revocation and separate categories. No live IDs added.
- Fourthwall: obtain public storefront configuration and verify official API docs, fetch products and cart, redirect to hosted checkout. No private keys in Git. Confirm merchant eligibility and policies. Preview links existing store; no API calls yet.
- Media: audit photographer and rights holder for each file, strip GPS, embed IPTC/XMP attribution and license URL where verified, keep originals private. Update ImageObject and press licensing. No claim that copied files can be tracked.
- Legal drafts require actual controller contact, retention, providers, jurisdiction and review before publication.
- Test desktop/mobile, keyboard, reduced motion, link integrity, forms, checkout and performance before release.