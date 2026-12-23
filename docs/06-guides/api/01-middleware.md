# Proxy (Middleware) Documentation

**Breadcrumbs:** [Documentation](../../index.md) > [Guides](../index.md) > [API](./index.md) > Middleware

Next.js 16 renamed the `middleware.ts` file convention to **`proxy.ts`** (exported function
`proxy`). This site uses it for optional request logging to a webhook.

## Table of Contents

- [Overview](#overview)
- [Files](#files)
- [Request Flow](#request-flow)
- [Matcher](#matcher)
- [Configuration](#configuration)
- [Security Considerations](#security-considerations)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Overview

For every matched page request, `proxy.ts`:

1. Continues the request unchanged (`NextResponse.next()`).
2. In development only, adds the response header `x-middleware-processed: true`.
3. When the webhook is enabled, posts a short message (timestamp, method, URL) to it **in the
   background** with `event.waitUntil(...)`, so the response never waits for the webhook. The
   request is aborted after 3 seconds; failures are logged with `Error sending to webhook:`.

The webhook is **disabled by default**.

## Files

```
proxy.ts              # proxy() + matcher config
middleware/config.ts  # webhook configuration and URL validation
```

## Request Flow

```typescript
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = NextResponse.next();
  if (!webhookConfig.enabled || !webhookConfig.url) return response;

  event.waitUntil(
    fetch(webhookConfig.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
      signal: AbortSignal.timeout(3000),
    }).catch((error) => console.error("Error sending to webhook:", error))
  );

  return response;
}
```

The payload is a Discord-style message: `{ "content": "<date>\n<METHOD>: <url>" }`.

## Matcher

The proxy runs on page requests only. Excluded:

- `api` routes, `_next/static`, `_next/image`
- the `images` and `fonts` folders, `favicon.ico`, `robots.txt`, `sitemap.xml`,
  `site.webmanifest`, and any path with a file extension
- router prefetch requests (`next-router-prefetch` header or `purpose: prefetch`)

```typescript
export const config = {
  matcher: [
    {
      source:
        "/((?!api|_next/static|_next/image|images|fonts|favicon.ico|robots.txt|sitemap.xml|site.webmanifest|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
```

## Configuration

| Variable          | Default   | Description                            |
| ----------------- | --------- | -------------------------------------- |
| `WEBHOOK_ENABLED` | `"false"` | Set to `"true"` to enable the webhook. |
| `WEBHOOK_URL`     | (empty)   | Webhook endpoint. Must be HTTPS.       |

`middleware/config.ts` validates the URL once, at startup, in `validateWebhookUrl()`:

- invalid URL → `console.error("Invalid webhook URL: ...")`, webhook disabled
- not HTTPS (also in development) → `console.warn(...)`, webhook disabled
- `WEBHOOK_ENABLED=true` without `WEBHOOK_URL` → warning, webhook disabled

`webhookConfig.enabled` is only `true` when the webhook is requested **and** the URL is a
valid HTTPS URL.

Example `.env`:

```bash
WEBHOOK_ENABLED="true"
WEBHOOK_URL="https://discord.com/api/webhooks/..."
```

## Security Considerations

- Only HTTPS webhook URLs are accepted.
- The debug header is only added in development.
- The payload contains the full request URL (including query string). Don't enable the webhook
  if URLs can contain personal data, or document it in the privacy policy.
- The webhook URL is a secret: keep it out of the repository (`.env*` is git-ignored).

## Testing

```bash
npx jest tests/proxy.test.ts tests/middleware
```

The tests reload the modules per test with a snapshot of `process.env`, and assert the expected
warnings/errors explicitly (the global console guard in `jest.setup.js` fails tests on any
unexpected `console.warn`/`console.error`).

## Troubleshooting

| Symptom                          | Check                                                                     |
| -------------------------------- | ------------------------------------------------------------------------- |
| Nothing arrives at the webhook   | `WEBHOOK_ENABLED="true"`, HTTPS `WEBHOOK_URL`, look for startup warnings. |
| Static files trigger the webhook | The path must match one of the exclusions in the matcher.                 |
| Changes to env vars ignored      | Restart the dev server / rebuild; the config is read at startup.          |
