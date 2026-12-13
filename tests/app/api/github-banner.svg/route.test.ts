/** @jest-environment node */

import { GET } from "@/app/api/github-banner.svg/route";

describe("GitHub banner route", () => {
  it("serves a cacheable SVG with security headers", async () => {
    const response = GET();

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
    const svg = await GET().text();

    expect(svg).toContain('role="img" aria-labelledby="banner-title banner-description"');
    expect(svg).toContain(
      '<title id="banner-title">Simon Stijnen — Software Engineer &amp; AI student</title>'
    );
    expect(svg).toContain('<desc id="banner-description">Portrait of Simon Stijnen');
    expect(svg).toContain("Hi, I&apos;m");
    expect(svg).toContain("at VIVES University of Applied Sciences.");
    expect(svg).not.toMatch(/xlink:href|xmlns:xlink/);
    expect(svg).not.toContain("AVAILABLE FOR INTERNSHIPS");
    expect(svg).not.toContain("OOSTKAMP, BELGIUM");
    expect(svg).not.toContain("feDropShadow");
    expect(svg).not.toContain("Python");
    expect(svg).toContain("<animateTransform");
    expect(svg).toContain('repeatCount="indefinite"');
    expect(svg).toContain("data:font/woff2;base64,");
    expect(svg).toContain("data:image/jpeg;base64,");
    expect(svg).toContain("</svg>");
    expect(svg).not.toMatch(/<script|<foreignObject|@import|href=\"(?!data:)/i);
  });
});
