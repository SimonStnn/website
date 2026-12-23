/** @jest-environment node */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-require-imports */

// Mock Next.js
jest.mock("next/server", () => ({
  NextResponse: {
    next: () => {
      const headers = new Map();
      return {
        headers: {
          set: jest.fn((key: string, value: string) => headers.set(key, value)),
          get: jest.fn((key: string) => headers.get(key)),
        },
      };
    },
  },
}));

type ProxyModule = typeof import("@/proxy");

function createRequest(url: string, method = "GET"): any {
  return {
    url,
    method,
    headers: new Map<string, string>(),
    nextUrl: { href: url, searchParams: new URLSearchParams() },
  };
}

function createEvent() {
  return { waitUntil: jest.fn() } as any;
}

function loadProxy(appConfig = { isProduction: false, isDevelopment: true }): ProxyModule {
  let mod!: ProxyModule;
  jest.isolateModules(() => {
    jest.doMock("@/lib/config", () => ({ appConfig }));
    mod = require("@/proxy");
  });
  return mod;
}

describe("proxy", () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;
  let fetchMock: jest.Mock;
  let timeoutSpy: jest.SpyInstance<AbortSignal, [number]> | undefined;

  beforeEach(() => {
    // Clears recorded calls only; the strict console guard from jest.setup.js stays in place.
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.WEBHOOK_ENABLED;
    delete process.env.WEBHOOK_URL;
    fetchMock = jest.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    global.fetch = fetchMock as any;
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    // Restore only the AbortSignal spy; restoreAllMocks would also drop the console guard.
    timeoutSpy?.mockRestore();
    timeoutSpy = undefined;
  });

  it("returns a response with the dev header", () => {
    const { proxy } = loadProxy();
    const response = proxy(createRequest("https://example.com"), createEvent());
    expect(response.headers.get("x-middleware-processed")).toBe("true");
  });

  it("does not set the dev header in production", () => {
    const { proxy } = loadProxy({ isProduction: true, isDevelopment: false });
    const response = proxy(createRequest("https://example.com"), createEvent());
    expect(response.headers.get("x-middleware-processed")).toBeUndefined();
  });

  it("skips webhook when disabled", () => {
    process.env.WEBHOOK_ENABLED = "false";
    process.env.WEBHOOK_URL = "https://webhook.example.com";
    const { proxy } = loadProxy();
    const event = createEvent();
    proxy(createRequest("https://example.com"), event);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(event.waitUntil).not.toHaveBeenCalled();
  });

  it("sends the webhook in the background via waitUntil without blocking", async () => {
    process.env.WEBHOOK_ENABLED = "true";
    process.env.WEBHOOK_URL = "https://webhook.example.com";
    let resolveFetch!: (value: Response) => void;
    fetchMock.mockImplementationOnce(
      () => new Promise<Response>((resolve) => (resolveFetch = resolve))
    );
    timeoutSpy = jest.spyOn(AbortSignal, "timeout");
    const { proxy } = loadProxy();
    const event = createEvent();

    // proxy returns synchronously while the fetch is still pending
    const response = proxy(createRequest("https://example.com/test", "POST"), event);
    expect(response).toHaveProperty("headers");
    expect(event.waitUntil).toHaveBeenCalledTimes(1);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://webhook.example.com",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("POST"),
        signal: expect.any(AbortSignal),
      })
    );
    // The webhook is bounded by a 3 s timeout signal, and that signal is the one fetch receives.
    expect(timeoutSpy).toHaveBeenCalledTimes(1);
    expect(timeoutSpy).toHaveBeenCalledWith(3000);
    expect(fetchMock.mock.calls[0][1].signal).toBe(timeoutSpy.mock.results[0].value);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.content).toContain("https://example.com/test");

    resolveFetch(new Response(null, { status: 204 }));
    await expect(event.waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
  });

  it("logs webhook errors from the background task", async () => {
    process.env.WEBHOOK_ENABLED = "true";
    process.env.WEBHOOK_URL = "https://webhook.example.com";
    const networkError = new Error("Network error");
    fetchMock.mockRejectedValueOnce(networkError);
    const error = jest.spyOn(console, "error").mockImplementationOnce(() => {});
    const { proxy } = loadProxy();
    const event = createEvent();

    proxy(createRequest("https://example.com"), event);
    await event.waitUntil.mock.calls[0][0];

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Error sending to webhook:", networkError);
  });

  it("logs a webhook timeout and does not rethrow it", async () => {
    process.env.WEBHOOK_ENABLED = "true";
    process.env.WEBHOOK_URL = "https://webhook.example.com";
    const timeoutError = new DOMException("The operation timed out.", "TimeoutError");
    fetchMock.mockRejectedValueOnce(timeoutError);
    const error = jest.spyOn(console, "error").mockImplementationOnce(() => {});
    const { proxy } = loadProxy();
    const event = createEvent();

    expect(() => proxy(createRequest("https://example.com"), event)).not.toThrow();
    await expect(event.waitUntil.mock.calls[0][0]).resolves.toBeUndefined();

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Error sending to webhook:", timeoutError);
  });

  it("skips webhook and logs an error when URL is invalid", () => {
    process.env.WEBHOOK_ENABLED = "true";
    process.env.WEBHOOK_URL = "invalid-url";
    const error = jest.spyOn(console, "error").mockImplementationOnce(() => {});
    const { proxy } = loadProxy();
    const event = createEvent();
    proxy(createRequest("https://example.com"), event);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Invalid webhook URL:",
      expect.objectContaining({ message: expect.stringContaining("Invalid URL") })
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(event.waitUntil).not.toHaveBeenCalled();
  });

  it("skips webhook and warns when URL is not HTTPS in production", () => {
    process.env.WEBHOOK_ENABLED = "true";
    process.env.WEBHOOK_URL = "http://webhook.example.com";
    const warn = jest.spyOn(console, "warn").mockImplementationOnce(() => {});
    const { proxy } = loadProxy({ isProduction: true, isDevelopment: false });
    const event = createEvent();
    proxy(createRequest("https://example.com"), event);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith("Webhook URL must use HTTPS protocol for security");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(event.waitUntil).not.toHaveBeenCalled();
  });

  it("skips webhook and warns when URL is not set", () => {
    process.env.WEBHOOK_ENABLED = "true";
    const warn = jest.spyOn(console, "warn").mockImplementationOnce(() => {});
    const { proxy } = loadProxy();
    const event = createEvent();
    proxy(createRequest("https://example.com"), event);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("WEBHOOK_URL is not set"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("excludes prefetch requests and static assets via the matcher", () => {
    const { config } = loadProxy();
    const [entry] = config.matcher;
    expect(entry.missing).toEqual([
      { type: "header", key: "next-router-prefetch" },
      { type: "header", key: "purpose", value: "prefetch" },
    ]);

    const source = new RegExp(`^${entry.source}$`);
    expect(source.test("/")).toBe(true);
    expect(source.test("/projects/my-project")).toBe(true);
    for (const path of [
      "/api/github-banner.svg",
      "/_next/static/chunk.js",
      "/_next/image",
      "/images/projects/x/a.jpg",
      "/fonts/domine-latin.woff2",
      "/favicon.ico",
      "/robots.txt",
      "/sitemap.xml",
      "/site.webmanifest",
      "/download/resume.pdf",
    ]) {
      expect(source.test(path)).toBe(false);
    }
  });
});
