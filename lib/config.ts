/**
 * Application configuration
 *
 * Public facts about the site and its author are hardcoded here: this file is their single source.
 * Only values that are private or differ per deployment come from environment variables (.env).
 * `NEXT_PUBLIC_*` variables are inlined at build time, so changing them requires a new build.
 */

// Site configuration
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
    knowsAbout: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Python",
      "AI",
      "LLMs",
      "Machine Learning",
      "APIs",
      "PostgreSQL",
      "Docker",
    ],
  },
};

// Analytics configuration
export const analyticsConfig = {
  gaId: process.env.NEXT_PUBLIC_GA_ID || "",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
};

// Application configuration
export const appConfig = {
  environment: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
  isTest: process.env.NODE_ENV === "test",
};
