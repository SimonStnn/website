/** @jest-environment node */
import nextConfig from "@/next.config";

// Identity wrapper so the test checks our config, not the analyzer's webpack hook.
jest.mock("@next/bundle-analyzer", () => ({
  __esModule: true,
  default: () => (config: unknown) => config,
}));

describe("next.config", () => {
  it("does not send the X-Powered-By header", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("sets the security headers on every route", async () => {
    expect(nextConfig.headers).toBeDefined();
    const rules = await nextConfig.headers!();

    expect(rules).toEqual([
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]);
  });
});
