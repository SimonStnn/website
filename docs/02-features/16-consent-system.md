# Consent System

**Navigation:** [Home](../index.md) → [Features & Components](./01-components-overview.md) → Consent System

The consent system asks visitors for cookie consent and stores their choice. It is meant to gate all analytics for GDPR and ePrivacy Directive compliance, but the analytics component does not use the stored choice yet.

> **Known issue: analytics does not check consent yet.** `components/meta/analytics.tsx` does not read `useConsent()`. It renders GA4 and GTM whenever both `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_GTM_ID` are set and the app is not running in development, whatever the visitor chose in the cookie banner. The privacy page (`app/privacy/page.tsx`) already promises consent-gating. This is planned to be fixed separately.

## Table of Contents

- [Architecture](#architecture)
- [ConsentProvider](#consentprovider)
- [CookieBanner](#cookiebanner)
- [CookieSettingsButton](#cookiesettingsbutton)
- [Analytics Integration](#analytics-integration)
- [How Consent Flows](#how-consent-flows)

## Architecture

```
ConsentProvider (wraps entire app in layout.tsx)
├── Analytics          ← does NOT read consent yet (known issue)
├── ThemeProvider
│   └── ...pages
│       └── CookieBanner   ← visible while isAsking
└── Footer
    └── CookieSettingsButton  ← shows the banner again
```

Consent state is stored in `localStorage` under the key `cookie-consent`. Using `localStorage` (not a cookie) means the consent mechanism itself doesn't require consent.

## ConsentProvider

**File:** `components/consent/ConsentProvider.tsx`

```typescript
type ConsentState = "accepted" | "declined" | null;

const { consent, isAsking, accept, decline, openSettings } = useConsent();
```

| Value        | Meaning         |
| ------------ | --------------- |
| `null`       | No decision yet |
| `'accepted'` | User accepted   |
| `'declined'` | User declined   |

**Reads** `localStorage` on mount (client-side only, safe for SSR). **Writes** on every `accept()` or `decline()` call.

`isAsking` is true while the banner should be visible: after reading `localStorage` without finding a choice, or after `openSettings()`. The banner is not in the server HTML, so it does not flash for visitors who already chose.

Browsers that block site data throw on every use of `localStorage`. The provider catches that: the choice then lasts until the next page load.

## CookieBanner

**File:** `components/consent/CookieBanner.tsx`

Bar at the bottom of the screen, only rendered while `isAsking`. It comes right after the skip link in the page, so it is early in the tab order.

- **Decline** button (outline): calls `decline()` and the banner disappears
- **Accept** button (primary): calls `accept()` and the banner disappears

The choice is stored, but analytics does not act on it yet (see the known issue above).

- Links to `/privacy` for the full privacy policy
- When opened from the footer it takes the focus and shows the current choice
- After a choice it announces the result and returns the focus to the footer button, or to `#main-content` on the first visit
- While it is open, it sets its height as `--cookie-banner-height` on `<html>`. `app/globals.css` uses that for the bottom padding of the page and `scroll-padding-bottom`, so the banner never hides the end of the page or the focused element

## CookieSettingsButton

**File:** `components/consent/CookieSettingsButton.tsx`

Placed in the footer's Navigate section. Calls `openSettings()`, which shows the banner again. The current choice stays valid until the visitor makes a new one.

## Analytics Integration

**File:** `components/meta/analytics.tsx`

The `Analytics` component is a `'use client'` component. It returns `null` when `NEXT_PUBLIC_GA_ID` or `NEXT_PUBLIC_GTM_ID` is empty or when the app runs in development. Otherwise it renders:

- Google Analytics 4 (`gtag.js`, via `next/script` with `strategy="afterInteractive"`)
- Google Tag Manager

There is no consent check (see the known issue at the top of this page).

Intended behaviour once fixed: read `useConsent()` and render nothing unless `consent === 'accepted'`.

## How Consent Flows

Intended flow. Today only the banner and the stored choice work this way; analytics ignores the choice (see the known issue above).

```
User visits site
      │
      ▼
ConsentProvider reads localStorage
      │
      ├── 'accepted' → Analytics renders scripts immediately
      ├── 'declined' → Analytics returns null (no scripts)
      └── null ──────→ CookieBanner appears
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
                 Accept              Decline
                    │                   │
            analytics load        analytics stay
            banner hides          blocked, banner hides
                    │                   │
              localStorage        localStorage
              'accepted'          'declined'
```

---

**Last Updated:** July 2025
**Related Docs:** [Analytics Guide](../06-guides/seo/04-analytics.md) | [Privacy & Compliance](../06-guides/07-privacy-compliance.md) | [Meta Components](./15-meta-components.md)
