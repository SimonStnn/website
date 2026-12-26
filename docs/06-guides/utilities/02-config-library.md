# Configuration Library

**Breadcrumbs:** [Documentation](../../index.md) > [Guides](../index.md) > [Utilities](./index.md) > Config Library

This guide documents the configuration system in `lib/config.ts`.

## Overview

Centralized configuration. Site and author facts are hardcoded; only private or deployment-specific values come from environment variables.

## Configuration Objects

### siteConfig

**Site-wide information:**

```typescript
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
```

### analyticsConfig

**Analytics settings:**

```typescript
export const analyticsConfig = {
  gaId: process.env.NEXT_PUBLIC_GA_ID || "",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
};
```

### appConfig

**Application environment:**

```typescript
export const appConfig = {
  environment: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
  isTest: process.env.NODE_ENV === "test",
};
```

## Usage

```typescript
import { siteConfig, analyticsConfig, appConfig } from "@/lib/config";

// Site info
const siteName = siteConfig.name;
const siteUrl = siteConfig.url;

// Analytics
if (analyticsConfig.gaId) {
  // Initialize GA
}

// Environment checks
if (appConfig.isDevelopment) {
  console.log("Development mode");
}
```

## Environment Variables

All variables are optional:

```bash
NEXT_PUBLIC_AUTHOR_PHONE="+32 4xx xx xx xx"
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"
NEXT_PUBLIC_GTM_ID="GTM-XXXXXXX"
```

## See Also

- [Utility Functions](./01-utility-functions.md)
- [Getting Started](../../04-development/01-getting-started.md)

---

**Last Updated:** February 2026
