import fs from "node:fs";
import path from "node:path";

import { NextResponse } from "next/server";

import { siteConfig } from "@/lib/config";

export const dynamic = "force-static";

// Embedded so the banner stays self-contained after GitHub's image proxy.
const domineFont = fs
  .readFileSync(path.join(process.cwd(), "public", "fonts", "domine-latin.woff2"))
  .toString("base64");
const portrait = fs
  .readFileSync(path.join(process.cwd(), "public", "images", "github-banner-portrait.jpg"))
  .toString("base64");

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createBanner(): string {
  const name = escapeXml(siteConfig.name);
  const jobTitle = escapeXml(siteConfig.person.jobTitle);
  const city = escapeXml(siteConfig.location.city);
  const country = escapeXml(siteConfig.location.country);

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="420" viewBox="0 0 1200 420" fill="none" role="img" aria-labelledby="banner-title banner-description" font-family="Domine, Georgia, serif" text-rendering="geometricPrecision">
  <title id="banner-title">${name} — ${jobTitle}</title>
  <desc id="banner-description">Portrait of Simon Stijnen with a short professional introduction, location, and a link to his portfolio.</desc>
  <style><![CDATA[
    @font-face {
      font-family: 'Domine';
      font-style: normal;
      font-weight: 400 700;
      src: url(data:font/woff2;base64,${domineFont}) format('woff2');
    }
  ]]></style>
  <defs>
    <linearGradient id="frame-gradient" x1="898" y1="42" x2="1126" y2="388" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFB900" />
      <stop offset="0.5" stop-color="#7FC7C7" />
      <stop offset="1" stop-color="#016B6F" />
    </linearGradient>
    <linearGradient id="accent-rule" x1="64" y1="144" x2="152" y2="144" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFB900" />
      <stop offset="1" stop-color="#016B6F" />
    </linearGradient>
    <linearGradient id="cta-gradient" x1="64" y1="346" x2="254" y2="390" gradientUnits="userSpaceOnUse">
      <stop stop-color="#016B6F" />
      <stop offset="1" stop-color="#009696" />
    </linearGradient>
    <radialGradient id="warm-wash" cx="240" cy="90" r="420" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFB900" stop-opacity="0.09" />
      <stop offset="1" stop-color="#FFB900" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="cool-wash" cx="1060" cy="420" r="440" gradientUnits="userSpaceOnUse">
      <stop stop-color="#016B6F" stop-opacity="0.08" />
      <stop offset="1" stop-color="#016B6F" stop-opacity="0" />
    </radialGradient>
    <clipPath id="portrait-clip">
      <rect x="902" y="46" width="220" height="338" rx="14" />
    </clipPath>
    <filter id="portrait-shadow" x="882" y="30" width="250" height="360" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#09090B" flood-opacity="0.14" />
    </filter>
  </defs>

  <rect width="1200" height="420" fill="#F8F8F8" />
  <rect width="1200" height="420" fill="url(#warm-wash)" />
  <rect width="1200" height="420" fill="url(#cool-wash)" />
  <g opacity="0.55" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round">
    <path d="M-120 470L240 -100" />
    <path d="M40 540L400 -30" />
    <path d="M180 580L540 10" />
    <path d="M300 570L660 0" />
  </g>
  <rect x="0.5" y="0.5" width="1199" height="419" rx="18" stroke="#E4E4E7" />

  <g>
    <text x="1136" y="60" text-anchor="end" fill="#414146" font-size="12.5" font-weight="700" letter-spacing="1.3">${city.toUpperCase()}, ${country.toUpperCase()}</text>

    <text x="64" y="126" xml:space="preserve" font-size="53" font-weight="700" letter-spacing="-1.4"><tspan fill="#414146">Hi, I&apos;m</tspan> <tspan fill="#016B6F">${name}</tspan></text>
    <rect x="64" y="138" width="88" height="4" fill="url(#accent-rule)" />
    <text x="64" y="176" fill="#09090B" font-size="19" font-weight="700">${jobTitle} at VIVES University of Applied Sciences.</text>

    <text x="64" y="208" fill="#414146" font-size="16.5">
      <tspan x="64">With over 5 years of hands-on experience, I craft scalable, maintainable</tspan>
      <tspan x="64" dy="26">software solutions that integrate AI, IoT, and automation to solve</tspan>
      <tspan x="64" dy="26">real-world problems—from LLM workflows to thermal monitoring systems.</tspan>
    </text>

    <g font-size="13" font-weight="600" fill="#27272A">
      <rect x="64" y="288" width="82" height="32" rx="8" fill="#FFFFFF" stroke="#D4D4D8" />
      <circle cx="77" cy="304" r="3.5" fill="#FFB900" />
      <text x="88" y="308">Python</text>

      <rect x="156" y="288" width="112" height="32" rx="8" fill="#FFFFFF" stroke="#D4D4D8" />
      <circle cx="169" cy="304" r="3.5" fill="#016B6F" />
      <text x="180" y="308">TypeScript</text>

      <rect x="278" y="288" width="58" height="32" rx="8" fill="#FFFFFF" stroke="#D4D4D8" />
      <circle cx="291" cy="304" r="3.5" fill="#4684AD" />
      <text x="302" y="308">AI</text>

      <rect x="346" y="288" width="78" height="32" rx="8" fill="#FFFFFF" stroke="#D4D4D8" />
      <circle cx="359" cy="304" r="3.5" fill="#7FC7C7" />
      <text x="370" y="308">LLMs</text>
    </g>

    <g>
      <rect x="64" y="344" width="192" height="44" rx="10" fill="url(#cta-gradient)" />
      <text x="92" y="373" fill="#FFFFFF" font-size="15" font-weight="700">View My Work</text>
      <path d="M218 367H232M228 363L232 367L228 371" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </g>

  <g filter="url(#portrait-shadow)">
    <rect x="898" y="42" width="228" height="346" rx="18" fill="url(#frame-gradient)" />
  </g>
  <image
    x="902"
    y="46"
    width="220"
    height="338"
    href="data:image/jpeg;base64,${portrait}"
    xlink:href="data:image/jpeg;base64,${portrait}"
    clip-path="url(#portrait-clip)"
    preserveAspectRatio="xMidYMid slice"
  />
</svg>`;
}

export function GET() {
  return new NextResponse(createBanner(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "Content-Security-Policy": "default-src 'none'; font-src data:; img-src data:",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
