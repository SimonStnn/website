# Environment Variables

**Navigation:** [Home](../index.md) > [Development](./README.md) > Environment Variables

---

## Overview

Environment variables are used to configure the Simon Stijnen Portfolio website for different environments (development, production, testing). Site and author details (name, URL, description, job title, school, employer, location, social links) are **not** environment variables: they are hardcoded in `lib/config.ts`. This guide provides a complete reference for all environment variables used in the project.

## Environment Files

### File Structure

```
/workspaces/website/
├── .env                # Your local environment (git-ignored)
├── .env.example        # Template file (committed to git)
└── .env.local          # Optional local overrides (git-ignored)
```

### File Priority

Next.js loads environment variables in this order (later files override earlier ones):

1. `.env` - Default values for all environments
2. `.env.local` - Local overrides (not committed to git)
3. `.env.development` - Development-specific (during `npm run dev`)
4. `.env.production` - Production-specific (during `npm run build`)
5. `.env.test` - Test-specific (during `npm test`)

**For this project, we primarily use `.env` for simplicity.**

## Variable Types

### Public Variables (`NEXT_PUBLIC_*`)

Variables prefixed with `NEXT_PUBLIC_` are **exposed to the browser** and can be accessed in client-side code.

**Characteristics:**

- Available in both server and client components
- Embedded in the JavaScript bundle at build time
- Visible in browser DevTools (anyone can see them)
- **Never store secrets here**

**Example:**

```typescript
// Accessible anywhere (server or client)
const gaId = process.env.NEXT_PUBLIC_GA_ID;
```

### Server-Only Variables

Variables **without** the `NEXT_PUBLIC_` prefix are **server-side only**.

**Characteristics:**

- Only available on the server
- Not included in the browser bundle
- Safe for secrets (API keys, webhook URLs)
- Accessed via `process.env` in server components

**Example:**

```typescript
// Only accessible in Server Components, API routes, middleware
const webhookUrl = process.env.WEBHOOK_URL;
```

## Complete Variable Reference

### `.env.example` Template

```env
# ==============================================================================
# PUBLIC VARIABLES (Exposed to Browser)
# ==============================================================================

# Author (Optional)
NEXT_PUBLIC_AUTHOR_PHONE=""             # Shown on the resume, hidden when empty

# Analytics (Optional)
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"     # Google Analytics ID
NEXT_PUBLIC_GTM_ID="GTM-XXXXXXX"     # Google Tag Manager ID

# ==============================================================================
# SERVER-SIDE ONLY VARIABLES (Never Exposed to Browser)
# ==============================================================================

# Webhooks (Optional)
WEBHOOK_URL="https://example.com/webhook"
WEBHOOK_ENABLED="false"
```

## Variable Descriptions

### Author

#### `NEXT_PUBLIC_AUTHOR_PHONE`

**Type:** String (public)  
**Required:** No  
**Default:** `""`  
**Used in:** Resume page and PDF

**Description:** Phone number on the resume, hidden when empty. It is kept out of the repository, but is public on the site once set.

### Analytics

#### `NEXT_PUBLIC_GA_ID`

**Type:** String (public)  
**Required:** No  
**Default:** `""`  
**Used in:** Google Analytics integration

**Description:** Google Analytics 4 measurement ID (format: `G-XXXXXXXXXX`).

**Where to get it:**

1. Create a GA4 property at [analytics.google.com](https://analytics.google.com/)
2. Go to Admin → Data Streams → Your stream
3. Copy the Measurement ID

**Example:**

```env
NEXT_PUBLIC_GA_ID="G-ABC123XYZ"
```

**Usage:**

```typescript
// lib/config.ts
export const analyticsConfig = {
  gaId: process.env.NEXT_PUBLIC_GA_ID || "",
};

// Only loads if ID is present
if (analyticsConfig.gaId) {
  // Initialize Google Analytics
}
```

#### `NEXT_PUBLIC_GTM_ID`

**Type:** String (public)  
**Required:** No  
**Default:** `""`  
**Used in:** Google Tag Manager integration

**Description:** Google Tag Manager container ID (format: `GTM-XXXXXXX`).

**Where to get it:**

1. Create a container at [tagmanager.google.com](https://tagmanager.google.com/)
2. Copy the Container ID from the top of the workspace

**Example:**

```env
NEXT_PUBLIC_GTM_ID="GTM-1234567"
```

### Server-Side Variables

#### `WEBHOOK_URL`

**Type:** String (server-only)  
**Required:** No  
**Default:** `""`  
**Used in:** Analytics webhook middleware

**Description:** URL to send analytics events to via webhook (must use HTTPS).

**Example:**

```env
WEBHOOK_URL="https://api.yourservice.com/analytics/events"
```

**Security:**

- Must use HTTPS in production
- Can use HTTP for local testing
- Never exposed to client

**Code usage:**

```typescript
// middleware/analytics.ts (server-side only)
const webhookUrl = process.env.WEBHOOK_URL;

if (webhookUrl) {
  await fetch(webhookUrl, {
    method: "POST",
    body: JSON.stringify(analyticsData),
  });
}
```

#### `WEBHOOK_ENABLED`

**Type:** Boolean (server-only)  
**Required:** No  
**Default:** `"false"`  
**Used in:** Analytics webhook toggle

**Description:** Enable or disable webhook functionality.

**Values:**

- `"true"` - Enable webhooks
- `"false"` - Disable webhooks

**Example:**

```typescript
const isWebhookEnabled = process.env.WEBHOOK_ENABLED === "true";
```

## Configuration Access

### Using the Config Module

The project provides a centralized configuration module at `lib/config.ts`:

```typescript
// lib/config.ts
export const siteConfig = {
  name: "Simon Stijnen",
  url: "https://simon.stijnen.be",
  description:
    "AI & Software Engineering student at Ghent University crafting scalable, maintainable solutions integrating AI, IoT, and automation for real-world impact.",
  recruiterSummary:
    "Software engineer and AI student focused on scalable web apps, LLM automation, and data-driven systems.",
  author: {
    name: "Simon Stijnen",
    email: "simon.stijnen.23+portfolio@gmail.com",
    // Kept out of the public repository
    phone: process.env.NEXT_PUBLIC_AUTHOR_PHONE || "",
  },
  location: {
    city: "Oostkamp",
    country: "Belgium",
  },
  social: {
    github: "https://github.com/SimonStnn",
    linkedin: "https://www.linkedin.com/in/simon-stijnen/",
  },
  person: {
    jobTitle: "Software Engineer & AI student",
    worksFor: [{ name: "Steadit", url: "https://steadit.be/" }],
    /** Current school */
    studiesAt: { name: "Ghent University", url: "https://www.ugent.be/en" },
    alumniOf: [{ name: "VIVES University of Applied Sciences", url: "https://www.vives.be/en" }],
    hasCredential: [{ name: "Electronics-ICT - Software Engineering & AI" }],
    knowsAbout: ["TypeScript", "React", "Next.js" /* ... */],
  },
};

export const analyticsConfig = {
  gaId: process.env.NEXT_PUBLIC_GA_ID || "",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
};

export const appConfig = {
  environment: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
  isTest: process.env.NODE_ENV === "test",
};
```

### Using Config in Components

**Always import from the config module, not directly from `process.env`:**

```typescript
// ✅ Correct - Type-safe and centralized
import { siteConfig } from "@/lib/config";

export function Header() {
  return <h1>{siteConfig.name}</h1>;
}

// ❌ Avoid - Duplicates a fact that lib/config.ts already holds
export function Header() {
  return <h1>Simon Stijnen</h1>;
}
```

## Environment-Specific Configuration

### Development Environment

**File:** `.env` (local)

```env
NEXT_PUBLIC_GA_ID=""  # Leave empty to disable analytics
NEXT_PUBLIC_GTM_ID="" # Leave empty to disable GTM
WEBHOOK_ENABLED="false"
```

**Running:**

```bash
npm run dev
```

### Production Environment

**Platform-specific (Vercel, Docker, etc.)**

**Vercel:**

Set environment variables in Vercel dashboard:

1. Go to Project Settings → Environment Variables
2. Add each variable with production values
3. Deploy

**Docker:**

`NEXT_PUBLIC_*` variables are inlined during `npm run build`, so they must be present when the image is built (`docker-compose.yml` passes them as build args from the shell or `.env`). Setting them only on the running container has no effect on prerendered pages and client code. Server-only variables are read at runtime:

```yaml
# docker-compose.yml
environment:
  - WEBHOOK_ENABLED=true
  - WEBHOOK_URL=https://example.com/webhook
```

### Test Environment

**File:** `.env.test` (optional)

```env
WEBHOOK_ENABLED="false"
```

**Running:**

```bash
npm test
```

## Validation and Debugging

### Checking Loaded Variables

**During development:**

```bash
npm run dev
```

Terminal shows:

```
  ▲ Next.js 16.4.6 (Turbopack)
  - Local:        http://localhost:3000
  - Environments: .env          # Shows which files are loaded
```

**In code (Server Component only):**

```typescript
export default function DebugPage() {
  console.log("GA ID:", process.env.NEXT_PUBLIC_GA_ID);
  console.log("Webhook URL:", process.env.WEBHOOK_URL); // Server-only

  return <div>Check terminal/console</div>;
}
```

**In code (Client Component):**

```typescript
"use client";

export function DebugClient() {
  console.log("GA ID:", process.env.NEXT_PUBLIC_GA_ID); // ✅ Works
  console.log("Webhook URL:", process.env.WEBHOOK_URL); // ❌ undefined (server-only)

  return <div>Check browser console</div>;
}
```

### Common Issues

#### Issue: Variables Not Updating

**Problem:** Changed `.env` but values don't update.

**Solution:** Restart the dev server:

```bash
# Stop server (Ctrl + C)
npm run dev
```

Environment variables are loaded once at startup, not hot-reloaded.

#### Issue: `undefined` in Client Component

**Problem:** `process.env.WEBHOOK_URL` is `undefined` in client component.

**Solution:** Server-only variables aren't accessible in client components. Either:

1. Use `NEXT_PUBLIC_*` prefix (if safe to expose)
2. Access via API route or Server Action

#### Issue: Build-Time vs Runtime

**Problem:** Variable changes don't appear in production build.

**Solution:**

- `NEXT_PUBLIC_*` variables are embedded at **build time**
- Rebuild after changing them:

  ```bash
  npm run build
  ```

- Server-only variables are read at **runtime** (no rebuild needed)
- In Docker, `.env` is not part of the build context (`.dockerignore`); `docker-compose.yml` passes the `NEXT_PUBLIC_*` values to the `Dockerfile` as build args instead. See [Docker Guide](../05-deployment/01-docker-guide.md#environment-variables).

## Security Best Practices

### ✅ Do's

- **Use `NEXT_PUBLIC_*` only for non-sensitive data**
- Store API keys, secrets as server-only variables
- Use different values for development and production
- Add `.env` to `.gitignore` (already done)
- Commit `.env.example` as a template

### ❌ Don'ts

- Never commit `.env` with real credentials
- Don't put secrets in `NEXT_PUBLIC_*` variables
- Don't hardcode values in source code
- Don't share production `.env` files publicly

## See Also

- [Getting Started](./01-getting-started.md) - Initial setup with environment variables
- [Development Workflow](./02-development-workflow.md) - Using variables during development
- [Next.js Config](./05-nextjs-config.md) - How config uses environment variables
- [Next.js Environment Variables Docs](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)

## Next Steps

- [Configure npm scripts](./04-npm-scripts.md) for different environments
- [Set up Next.js config](./05-nextjs-config.md) to use environment variables
- [Deploy your site](../05-deployment/README.md) with production environment variables

---

**Last updated:** February 2026
