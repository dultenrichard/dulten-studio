# Studio visitor-journey audit

Audit date: 2026-12-20. Scope: Studio preview, not the production site. The live observations below describe the site at the time of inspection, before the follow-up improvements in progress. Do not treat this as an accessibility certification.

## Method and evidence

- **Live desktop browser** (1363 × 936 CSS pixels): visually inspected the homepage and gallery, followed public visitor journeys using real links and buttons, inspected accessible names, keyboard focus, and computed colors.
- **Repository source**: reviewed all 36 HTML paths; 25 content/error pages and 11 redirect-only paths. Reviewed internal navigation, route labels, CTA destinations and the existing regression suite.
- Mobile, landscape, reduced-motion, and download behavior are addressed in automated Playwright tests. The live desktop browser inspection does not itself establish mobile results.
- External booking and shop actions were not submitted. External article availability, bookings, publication rights and social media access were not independently verified in this audit.

## Visitor journeys

| Visitor | Observed route | Assessment | Follow-up |
| --- | --- | --- | --- |
| Journalist/editor | Home → Press → Download biographies and media kit → Media kit | Live. Two obvious clicks, clear distinctions between independent coverage and personal accounts, downloadable material and transparent photo permissions. | Keep Press prominent; change the Speaking page's Media kit link to the actual kit. Use consistent navigation and theme. |
| Potential mentor | Home → Projects → Mentor a young entrepreneur → Mentorship → project evidence | Source and live project/mentorship links; strong reciprocal routes but Contact/Work with me is initially difficult to discover. | Discreet global Connect link, plus concrete project evidence (only documented examples; do not overstate maturity or traction). |
| Employer | Work with me → Hiring → Explore my experience → 2026 archive | Live. Hiring landing exists and links to evidence; chronology is less useful than skill-based highlights for an employer. | Improve quick scan of confirmed capabilities/experience. Consider a dedicated concise, public-appropriate résumé only if the owner supplies or approves one. |
| Reader/peer | Writing → Search for nothingness → essay → related reading | Live. Search narrowed to one result and essay opened. Editorial caveats and back links help. | Normalize navigation, fix singular/plural result wording; consider search entry points from relevant interest pages. |
| Curious visitor | Interests → Next → Art & design → card detail → All interests | Live. Card opens and return restored second card. Next control, position indicator, clear detail and contextual prev/next links work. | Retain six themes and test all card destinations/selected-return state. Link to actual examples as they become available. |
| Keyboard visitor | Carousel receives focus → End → last card → Tab to first card → Tab to second card | Live. Counter updated and cards focused within the viewport. Each card has an accessible name. | Preserve keyboard reveal behavior in pinned and horizontal fallback modes; verify small height/width changes and skip links. |
| Shopper | Shop → external collection | Live landing page. CTA points to Fourthwall; it already identifies the external fulfillment provider. | The landing page is sparse; consider a real licensed product photograph or actual project image when available. No checkout in preview. |
| Subscriber | Correspondence → essays | Live. Clearly states subscriptions are not open; Read the essays link navigated to Writing. | Keep honest wording and the functioning writing handoff. |

## Priorities

1. **High — route discovery:** place a low-prominence “Connect” link in consistent global navigation; avoid replacing the personal homepage's broad editorial identity with an employment pitch.
2. **High — contrast:** at audit time the media-kit local nav and eyebrow rendered as #801818 on #101311, computed WCAG contrast 1.84:1. This is below 4.5:1 for ordinary text. Ensure sufficiently contrasting links and focus styles in both themes, including in pages without a theme script.
3. **High — responsive carousel:** in source, reduced-motion/short-height return-to-interest handling was initially horizontal-only, and same-width height changes were not measured. Test returning to the correct card and section, viewport height changes, Home/End, Tab, and native horizontal fallback. Avoid scroll traps.
4. **Medium — common navigation:** normalize order and labels for article pages (legacy “Work” versus Experience), 404, Shop, and other content pages. Keep local topic navigation contextual and clearly labeled. Correct Speaking's “Media kit” destination. Redirect-only paths need no site header.
5. **Medium — editorial trust:** retain precise self-reported versus independent-source labels. Introduce one brief concrete identity line without reducing a personal portfolio to a résumé. Avoid unsupported claims and client/traction metrics. Confirm photograph permissions before offering press downloads.
6. **Medium — search and conversion:** fix “1 results”, support search no-results and reset state, and make key reader/mentor/employer/journalist routes executable by keyboard and pointer.

## Regression checklist

- Desktop/mobile/landscape and narrow (320px) viewport layouts; mobile menu state, Escape and focus return.
- Six consolidated interest card links, selected-card counter, related topic pages (including nested nature and rugby pages), return state, Home/End and Tab.
- Reduced-motion and short-height fallback, including direct interest-return URL and same-width resize.
- Press → media kit → speaking; Projects → mentor section → project evidence; Hiring → relevant experience; Writing search → result → related reading.
- Check only link integrity for external actions (no booking, subscription, purchase, or personal-data submission).
- All internal routes, fragments and downloads; ensure Studio retains noindex.

