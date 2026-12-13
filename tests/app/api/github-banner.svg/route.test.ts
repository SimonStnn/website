/** @jest-environment node */

import { GET } from "@/app/api/github-banner.svg/route";

describe("GitHub banner route", () => {
  it("serves a cacheable SVG with security headers", async () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/svg+xml; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=86400");
    expect(response.headers.get("Content-Security-Policy")).toBe("default-src 'none'");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(await response.text()).toContain('viewBox="0 0 1200 280"');
  });

  it("returns accessible and self-contained artwork", async () => {
    const svg = await GET().text();

    expect(svg).toContain('role="img" aria-labelledby="banner-title banner-description"');
    expect(svg).toContain(
      '<title id="banner-title">SIMON STIJNEN — SOFTWARE ENGINEER &amp; AI STUDENT</title>'
    );
    expect(svg).toContain('<desc id="banner-description">');
    expect(svg).toContain("SOFTWARE ENGINEER &amp; AI STUDENT");
    expect(svg).toContain("</svg>");
    expect(svg).not.toMatch(/<script|<image|<foreignObject|@import|href=/i);
  });
});
