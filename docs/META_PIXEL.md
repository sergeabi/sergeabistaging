# Meta Pixel
Pixel ID: `3036842250008720`. Shared consent and tracking logic lives in site/cookies.js; no third-party Meta script or noscript beacon is requested before advertising opt-in. The v4 consent key requests fresh advertising consent for selected offer views and outbound interactions. A valid v3 GA4 choice remains effective until the visitor saves new preferences; GA4 tracking code is unchanged.

## Events
| Event | Trigger |
| --- | --- |
| PageView | Once per eligible document visit |
| ViewContent | Once per reviewed commercial offer page visit (18 exact routes from the allowlist in cookies.js) |
| BookingClick | Genuine click to Serge's Calendly booking link |
| WhatsAppClick | Genuine click to a WhatsApp link |
| BookClick | Genuine click to one of the two known 109 Amazon book listings |

The last three are custom click-intent events, not confirmed bookings, purchases, leads or messages. There is no custom event payload with contact details, destination URLs, audit information or form fields. The Meta SDK can receive the current page and referrer URL; review URLs and referrers which may expose personal information. Additional interaction events are suppressed on identified sensitive-content routes/referrers, privacy and Audit contexts; the existing PageView behavior remains unchanged. The production hostname is restricted to sergeabi.com; preview requests are intentionally not sent. The therapy-comparison article and 404 are excluded from all Pixel events.

## Before launch
- In Meta Events Manager, verify automatic advanced matching and automatic event detection remain disabled. The site disables automatic configuration and does not send Audit answers or confirmed conversions.
- Review new routes for sensitive content and any URLs or referrers which may expose personal information; only add non-sensitive commercial offer routes to the ViewContent allowlist.
- Review the updated privacy notice and Meta's data handling settings.

## Review and test
1. Run `node tests/meta-pixel.test.cjs` for mocked consent and event checks without network calls.
2. In private preview, inspect the updated four-language consent copy and independent settings. Pixel traffic remains disabled on preview.
3. After merge and deployment, use Meta Events Manager > Test events on the live site. Accept advertising consent (the v4 banner appears again). Verify PageView on the homepage, ViewContent on /life-coaching/ and /retreats/, BookingClick when clicking the Calendly link, WhatsAppClick when clicking the WhatsApp widget, and BookClick when opening the Amazon book link. Return from external pages to continue testing; no booking, message or purchase is required.
4. Verify no SDK or events for a fresh visit, rejection, or GA4-only consent. Withdraw advertising consent and verify future clicks send no events and accessible _fbp and _fbc cookies are removed. Check GA4 continues with analytics consent and ensure no duplicate page/offer events on repeated consent changes.
5. The Pixel does not measure confirmed purchases, bookings or leads. Any additional event needs separate approval and a privacy review.
