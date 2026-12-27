/** @jest-environment node */

import fs from "node:fs";
import path from "node:path";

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
    expect(svg).toContain("at Ghent University.");
    expect(svg).not.toMatch(/xlink:href|xmlns:xlink/);
    expect(svg).not.toContain("AVAILABLE FOR INTERNSHIPS");
    expect(svg).not.toContain("feDropShadow");
    expect(svg).not.toContain("Python");
    expect(svg).toContain("@keyframes beam-drift-0");
    expect(svg).toContain("infinite");
    expect(svg).toContain('fill="#F6F1E6"');
    expect(svg).toContain("data:font/woff2;base64,");
    expect(svg).toContain("data:image/webp;base64,");
    expect(svg).toContain("</svg>");
    expect(svg).not.toMatch(/<script|<foreignObject|@import|href="(?!data:)/i);
  });

  it("serves a dark palette for ?theme=dark", async () => {
    const svg = await GET(request("?theme=dark")).text();

    expect(svg).toContain('fill="#0B1612"');
    expect(svg).toContain('fill="#EDE7D8"');
    expect(svg).toContain('fill="#5FB88F"');
    expect(svg).toContain('stroke="#213A2F"');
    expect(svg).not.toContain('rx="18" fill="#F6F1E6"');
    expect(svg).toContain("data:image/webp;base64,");
  });

  // The banner has its own copy of the colors: keep it equal to the design tokens of the site.
  it.each([
    ["light", /:root \{([\s\S]*?)\n\}/],
    ["dark", /\.dark \{([\s\S]*?)\n {2}\}/],
  ])("uses the colors of the %s site theme", async (theme, block) => {
    const css = fs.readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");
    const tokens = css.replace(/\r/g, "").match(block)![1];
    const svg = (await GET(request(`?theme=${theme}`)).text()).toLowerCase();
    for (const name of ["background", "foreground", "muted-foreground", "border", "accent"]) {
      const color = tokens.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];
      expect(svg).toContain(`"${color}"`);
    }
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

    expect(svg).toContain('fill="#F6F1E6"');
    expect(svg).not.toContain('fill="#0B1612"');
  });
});
