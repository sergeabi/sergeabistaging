# Meta Pixel
Pixel ID: `3036842250008720`. One explicit PageView per document visit. The standard asynchronous Meta loader is in site/cookies.js; no third-party Meta script or noscript beacon is requested before advertising opt-in. The v3 consent key prompts returning visitors again because advertising is a new purpose. GA4's existing analytics consent interface and tracking script remain unchanged.

## Before launch
- In Meta Events Manager, verify the pixel belongs to Serge Abi and review automatic advanced matching and automatic event detection settings; keep both disabled. The site disables automatic configuration and does not send Audit answers, email, names, lead/booking events or custom parameters.
- The production hostname is restricted to sergeabi.com; preview requests are intentionally not sent. The therapy-comparison article and 404 are excluded. Review new routes for sensitive content and any URLs or referrers which may expose personal information before enabling tracking.
- Review the updated privacy notice and Meta's data handling settings.

## Review and test
1. Open a private preview to inspect the consent banner in EN, FR, ES and AR and customize the analytics and advertising settings independently.
2. After approval and deployment, use Meta Events Manager > Test events on the live site. Clear site storage or use a clean browser session. Confirm no Meta requests before choosing, when rejecting, and when accepting analytics only.
3. Accept advertising only and verify one PageView from the correct pixel; navigate to another public page and verify another PageView. GA4 should remain off if analytics is declined.
4. Reopen Cookie preferences and withdraw advertising consent; verify no subsequent Pixel events and that accessible _fbp and _fbc first-party cookies are removed. Check again on a new navigation.
5. The pixel does not measure purchases, bookings or leads. Any additional event needs separate approval and a privacy review.
