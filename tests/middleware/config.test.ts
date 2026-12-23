/** @jest-environment node */
/* eslint-disable @typescript-eslint/no-require-imports */

type ConfigModule = typeof import("@/middleware/config");

function loadConfig(): ConfigModule {
  let mod!: ConfigModule;
  jest.isolateModules(() => {
    mod = require("@/middleware/config");
  });
  return mod;
}

describe("middleware/config", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Clears recorded calls only; the strict console guard from jest.setup.js stays in place.
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.WEBHOOK_URL;
    delete process.env.WEBHOOK_ENABLED;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("webhookConfig", () => {
    it("is disabled by default", () => {
      const { webhookConfig } = loadConfig();
      expect(webhookConfig.enabled).toBe(false);
      expect(webhookConfig.url).toBeNull();
    });

    it("enables when WEBHOOK_ENABLED is true and URL is valid HTTPS", () => {
      process.env.WEBHOOK_ENABLED = "true";
      process.env.WEBHOOK_URL = "https://example.com";
      const { webhookConfig } = loadConfig();
      expect(webhookConfig.enabled).toBe(true);
      expect(webhookConfig.url).toBe("https://example.com");
    });

    it("disables and warns if URL is not HTTPS", () => {
      process.env.WEBHOOK_ENABLED = "true";
      process.env.WEBHOOK_URL = "http://example.com";
      const warn = jest.spyOn(console, "warn").mockImplementationOnce(() => {});
      const { webhookConfig } = loadConfig();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith("Webhook URL must use HTTPS protocol for security");
      expect(webhookConfig.url).toBeNull();
      expect(webhookConfig.enabled).toBe(false);
    });

    it("disables and logs an error if URL is invalid", () => {
      process.env.WEBHOOK_ENABLED = "true";
      process.env.WEBHOOK_URL = "invalid-url";
      const error = jest.spyOn(console, "error").mockImplementationOnce(() => {});
      const { webhookConfig } = loadConfig();
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "Invalid webhook URL:",
        expect.objectContaining({ message: expect.stringContaining("Invalid URL") })
      );
      expect(webhookConfig.url).toBeNull();
      expect(webhookConfig.enabled).toBe(false);
    });

    it("disables and warns if enabled without URL", () => {
      process.env.WEBHOOK_ENABLED = "true";
      const warn = jest.spyOn(console, "warn").mockImplementationOnce(() => {});
      const { webhookConfig } = loadConfig();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("WEBHOOK_URL is not set"));
      expect(webhookConfig.enabled).toBe(false);
    });

    it("includes default headers", () => {
      const { webhookConfig } = loadConfig();
      expect(webhookConfig.includeHeaders).toEqual([
        "user-agent",
        "referer",
        "accept",
        "accept-language",
        "x-forwarded-for",
      ]);
    });
  });

  describe("validateWebhookUrl", () => {
    it("returns null for empty input without logging", () => {
      const { validateWebhookUrl } = loadConfig();
      expect(validateWebhookUrl(undefined)).toBeNull();
      expect(validateWebhookUrl("")).toBeNull();
    });

    it("accepts HTTPS URLs", () => {
      const { validateWebhookUrl } = loadConfig();
      expect(validateWebhookUrl("https://hooks.example.com/x")).toBe("https://hooks.example.com/x");
    });
  });
});
