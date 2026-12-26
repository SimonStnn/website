const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  // Start with a clean environment — only NODE_ENV is kept for Jest
  process.env = { NODE_ENV: "test" };
});

afterEach(() => {
  process.env = originalEnv;
});

describe("siteConfig", () => {
  it("ignores environment variables for public site and author facts", () => {
    process.env.NEXT_PUBLIC_SITE_NAME = "Custom Name";
    process.env.NEXT_PUBLIC_AUTHOR_JOB_TITLE = "Custom Title";

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { siteConfig } = require("@/lib/config");

    expect(siteConfig.name).toBe("Simon Stijnen");
    expect(siteConfig.person.jobTitle).toBe("Software Engineer & AI student");
  });

  it("reads the phone number from the environment and hides it by default", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    expect(require("@/lib/config").siteConfig.author.phone).toBe("");

    jest.resetModules();
    process.env.NEXT_PUBLIC_AUTHOR_PHONE = "+32 400 00 00 00";
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    expect(require("@/lib/config").siteConfig.author.phone).toBe("+32 400 00 00 00");
  });
});

describe("analyticsConfig", () => {
  it("uses empty strings when no env vars are set", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { analyticsConfig } = require("@/lib/config");

    expect(analyticsConfig.gaId).toBe("");
    expect(analyticsConfig.gtmId).toBe("");
  });

  it("uses env var values when set", () => {
    process.env.NEXT_PUBLIC_GA_ID = "G-TEST123";
    process.env.NEXT_PUBLIC_GTM_ID = "GTM-TEST456";

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { analyticsConfig } = require("@/lib/config");

    expect(analyticsConfig.gaId).toBe("G-TEST123");
    expect(analyticsConfig.gtmId).toBe("GTM-TEST456");
  });
});

describe("appConfig", () => {
  it("detects test environment", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { appConfig } = require("@/lib/config");

    expect(appConfig.environment).toBe("test");
    expect(appConfig.isTest).toBe(true);
    expect(appConfig.isProduction).toBe(false);
    expect(appConfig.isDevelopment).toBe(false);
  });
});
