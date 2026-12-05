# FAQ editing
- [ ] Add bilingual FAQ editing under Website Content using existing permanent storage.
- [ ] Verify saving, storefront display, Arabic layout, and regression tests.

# Arabic admin pages
- [x] Finish Overview and Products & Prices labels, actions, messages, and Arabic formatting.
- [x] Check Orders and Reviews translations and right-to-left layout.
- [x] Verify all four pages with temporary authorized access on mobile and desktop; all 32 regression tests passed. Temporary review removed and test administrator access revoked.

# Package image management
- [x] Add a permanent per-package image field without changing game covers.
- [x] Add secure admin upload, replace, and remove controls for every package.
- [x] Show custom images on package and offer cards with the existing game-cover fallback.
- [x] Add regression coverage and verify the admin-to-storefront flow on mobile, including homepage and offer cards.

# Celestia Crystals import

- [x] Confirm permission and inspect the source repository.
- [x] Restore application code, original artwork, and public assets.
- [x] Recreate source schema, storage buckets, and sign-in providers in Lovable Cloud.
- [x] Confirm clean build and 15 passing source tests.
- [x] Compare core storefront controls on desktop and phone.
- [x] Verify customer order creation and tracking, administrator read/update, and signed-out rejection; clean temporary records.
- [ ] Import existing records, users, and uploaded files — waiting for original exports.
- [ ] Verify original-user email recovery and access — waiting for user exports and email interaction.
- [ ] Verify Resend delivery — waiting for retained provider settings.
- [ ] Verify browser push — waiting for a real administrator browser permission.
- [ ] Finish full-page and payment-proof upload verification — requires a payment-proof test file and remaining original-import checks.

# Requested notification updates
- [x] Stop reviews carousel from scrolling the page; open homepage at top.
- [x] Extend existing private notification history, rejection reasons, secure realtime updates and read counts.
- [x] Add customer and administrator notification centers, menu dots and admin push controls.
- [x] Connect website-management events to existing alerts and encrypted, fetch-delivered Web Push.
- [x] Test customer/admin isolation, status changes, history, read state, mobile layout and homepage scrolling; all 23 regression tests passed and temporary records/role removed.
- [ ] Verify external push arrival with the website closed — blocked by the sandbox browser denying a real push subscription; requires publishing and enabling notifications on the authorized administrator’s device.

# Installable app and private AI order helper
- [x] Add CELESTIA manifest, Android/maskable icons, splash metadata, install action, and real push service-worker registration without offline caching.
- [x] Add token-verified customer push subscriptions and status-change delivery for every genuine status transition.
- [x] Add a streaming AI Gateway helper grounded only in the verified order and stated store policies.
- [x] Preserve native-feeling mobile navigation, safe areas, existing design, and homepage top-on-open behavior.
- [x] Test AI privacy and real grounded answers, install metadata, mobile navigation, ordering, admin updates, customer/admin notifications, and all 29 regressions; clean temporary orders and revoke the test role.
- [ ] Verify actual Android installation and closed-app push arrival on physical devices — blocked by the sandbox browser's incognito Push API restriction; requires publishing and enabling notifications on the user's devices.
