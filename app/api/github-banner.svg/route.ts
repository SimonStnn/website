import fs from "node:fs";
import path from "node:path";

import { NextResponse } from "next/server";

import { siteConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

type Theme = "light" | "dark";

// Mirrors the design tokens in app/globals.css (resolved to hex) so the banner
// cannot drift from the site's light and dark themes.
const palettes = {
  light: {
    background: "#F8F8F8", // --background
    foreground: "#09090B", // --foreground
    muted: "#414146", // --muted-foreground
    border: "#E4E4E7", // --border
    primary: "#016B6F", // --primary
    primarySoft: "#6DBFC2", // --secondary (oklch(75.378% 0.0804 198.707))
    accent: "#FFB900", // --accent
    ctaFrom: "#016B6F", // --primary
    ctaTo: "#009696",
    onPrimary: "#FFFFFF", // --primary-foreground
    beamColor: "#FFFFFF",
    beamBase: "0.55",
    beamLow: "0.35",
    beamHigh: "0.62",
    warmWash: "0.09",
    coolWash: "0.08",
  },
  dark: {
    background: "#18181B", // --background
    foreground: "#F4F4F5", // --foreground
    muted: "#A1A1AA", // --muted-foreground
    border: "#23304A", // --border (oklch(31.046% 0.05034 263.456))
    primary: "#6E95E7", // --primary (hsl(221, 72%, 67%))
    primarySoft: "#1E315B", // --secondary (oklch(0.32 0.08 264.2))
    accent: "#FFD600", // --accent
    ctaFrom: "#1E315B", // --secondary
    ctaTo: "#6E95E7", // --primary
    onPrimary: "#F4F4F5", // --primary-foreground
    beamColor: "#FFFFFF",
    beamBase: "0.12",
    beamLow: "0.07",
    beamHigh: "0.15",
    warmWash: "0.10",
    coolWash: "0.14",
  },
} as const satisfies Record<Theme, Record<string, string>>;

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

function createBanner(theme: Theme): string {
  const palette = palettes[theme];
  const name = escapeXml(siteConfig.name);
  const jobTitle = escapeXml(siteConfig.person.jobTitle);
  const school = escapeXml(siteConfig.person.alumniOf[0].name);
  const yearsOfExperience = new Date().getFullYear() - 2021;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420" fill="none" role="img" aria-labelledby="banner-title banner-description" font-family="Domine, Georgia, serif" text-rendering="geometricPrecision">
  <title id="banner-title">${name} — ${jobTitle}</title>
  <desc id="banner-description">Portrait of ${name} with a short professional introduction.</desc>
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
      <stop stop-color="${palette.accent}" />
      <stop offset="0.5" stop-color="${palette.primarySoft}" />
      <stop offset="1" stop-color="${palette.primary}" />
    </linearGradient>
    <linearGradient id="accent-rule" x1="64" y1="144" x2="152" y2="144" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.accent}" />
      <stop offset="1" stop-color="${palette.primary}" />
    </linearGradient>
    <linearGradient id="cta-gradient" x1="64" y1="318" x2="254" y2="362" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.ctaFrom}" />
      <stop offset="1" stop-color="${palette.ctaTo}" />
    </linearGradient>
    <radialGradient id="warm-wash" cx="240" cy="90" r="420" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.accent}" stop-opacity="${palette.warmWash}" />
      <stop offset="1" stop-color="${palette.accent}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="cool-wash" cx="1060" cy="420" r="440" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.primary}" stop-opacity="${palette.coolWash}" />
      <stop offset="1" stop-color="${palette.primary}" stop-opacity="0" />
    </radialGradient>
    <clipPath id="portrait-clip">
      <rect x="902" y="46" width="220" height="338" rx="14" />
    </clipPath>
  </defs>

  <rect width="1200" height="420" rx="18" fill="${palette.background}" />
  <rect width="1200" height="420" fill="url(#warm-wash)" />
  <rect width="1200" height="420" fill="url(#cool-wash)" />
  <g opacity="${palette.beamBase}" stroke="${palette.beamColor}" stroke-width="26" stroke-linecap="round">
    <animateTransform
      attributeName="transform"
      type="translate"
      values="-32 0; 32 0; -32 0"
      dur="22s"
      repeatCount="indefinite"
    />
    <animate attributeName="opacity" values="${palette.beamLow}; ${palette.beamHigh}; ${palette.beamLow}" dur="18s" repeatCount="indefinite" />
    <path d="M-120 470L240 -100" />
    <path d="M40 540L400 -30" />
    <path d="M180 580L540 10" />
    <path d="M300 570L660 0" />
  </g>
  <rect x="0.5" y="0.5" width="1199" height="419" rx="18" stroke="${palette.border}" />

  <g>
    <text x="64" y="126" xml:space="preserve" font-size="53" font-weight="700" letter-spacing="-1.4"><tspan fill="${palette.foreground}">Hi, I&apos;m</tspan> <tspan fill="${palette.primary}">${name}</tspan></text>
    <rect x="64" y="138" width="88" height="4" fill="url(#accent-rule)" />
    <text x="64" y="176" fill="${palette.foreground}" font-size="19" font-weight="700">${jobTitle} at ${school}.</text>

    <text x="64" y="208" fill="${palette.muted}" font-size="16.5">
      <tspan x="64">With over ${yearsOfExperience} years of hands-on experience, I craft scalable, maintainable</tspan>
      <tspan x="64" dy="26">software solutions that integrate AI, IoT, and automation to solve</tspan>
      <tspan x="64" dy="26">real-world problems—from LLM workflows to thermal monitoring systems.</tspan>
    </text>

    <g>
      <rect x="64" y="318" width="192" height="44" rx="10" fill="url(#cta-gradient)" />
      <text x="92" y="347" fill="${palette.onPrimary}" font-size="15" font-weight="700">View My Work</text>
      <path d="M218 341H232M228 337L232 341L228 345" stroke="${palette.onPrimary}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </g>

  <rect x="898" y="42" width="228" height="346" rx="18" fill="url(#frame-gradient)" />
  <image
    x="902"
    y="46"
    width="220"
    height="338"
    href="data:image/jpeg;base64,${portrait}"
    clip-path="url(#portrait-clip)"
    preserveAspectRatio="xMidYMid slice"
  />
</svg>`;
}

export function GET(request: Request) {
  const theme: Theme = new URL(request.url).searchParams.get("theme") === "dark" ? "dark" : "light";

  return new NextResponse(createBanner(theme), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      // Allow the inline @font-face / stylesheet, keep scripts and network fetches blocked.
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
