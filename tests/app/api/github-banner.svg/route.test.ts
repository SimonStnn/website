/** @jest-environment node */

import { GET } from "@/app/api/github-banner.svg/route";

const request = (query = "") =>
  new Request(`https://simon.stijnen.be/api/github-banner.svg${query}`);

describe("GitHub banner route", () => {
  it("serves a cacheable SVG with security headers", async () => {
    const response = GET(request());

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/svg+xml; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=86400");
    expect(response.headers.get("Content-Security-Policy")).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:"
    );
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(await response.text()).toContain('viewBox="0 0 1200 420"');
  });

  it("returns accessible, self-contained artwork from the portfolio visual system", async () => {
    const svg = await GET(request()).text();

    expect(svg).toContain('role="img" aria-labelledby="banner-title banner-description"');
    expect(svg).toContain(
      '<title id="banner-title">Simon Stijnen — Software Engineer &amp; AI student</title>'
    );
    expect(svg).toContain('<desc id="banner-description">Portrait of Simon Stijnen');
    expect(svg).toContain("Hi, I&apos;m");
    expect(svg).toContain("at VIVES University of Applied Sciences.");
    expect(svg).not.toMatch(/xlink:href|xmlns:xlink/);
    expect(svg).not.toContain("AVAILABLE FOR INTERNSHIPS");
    expect(svg).not.toContain("feDropShadow");
    expect(svg).not.toContain("Python");
    expect(svg).toContain("@keyframes beam-drift-0");
    expect(svg).toContain("infinite");
    expect(svg).toContain('fill="#F8F8F8"');
    expect(svg).toContain("data:font/woff2;base64,");
    expect(svg).toContain("data:image/webp;base64,");
    expect(svg).toContain("</svg>");
    expect(svg).not.toMatch(/<script|<foreignObject|@import|href="(?!data:)/i);
  });

  it("serves a dark palette for ?theme=dark", async () => {
    const svg = await GET(request("?theme=dark")).text();

    expect(svg).toContain('fill="#18181B"');
    expect(svg).toContain('fill="#F4F4F5"');
    expect(svg).toContain('fill="#6E95E7"');
    expect(svg).toContain('stroke="#23304A"');
    expect(svg).not.toContain('fill="#F8F8F8"');
    expect(svg).toContain("data:image/webp;base64,");
  });

  it("stops all motion for viewers who prefer reduced motion", async () => {
    const svg = await GET(request()).text();

    // Motion is CSS-only, so the reduced-motion query can switch every animation off.
    expect(svg).not.toMatch(/<animate/);
    expect(svg).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*\.beam, \.thermal-hot \{ animation: none; \}/
    );
  });

  it("renders the same artwork on every request", async () => {
    const first = await GET(request("?theme=dark")).text();
    const second = await GET(request("?theme=dark")).text();

    expect(first).toBe(second);
    expect(first).toContain('class="thermal-hot"');
  });

  it("falls back to the light palette for unknown themes", async () => {
    const svg = await GET(request("?theme=neon")).text();

    expect(svg).toContain('fill="#F8F8F8"');
    expect(svg).not.toContain('fill="#18181B"');
  });
});
