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
    ctaTo: "#007F80", // keeps white button text above 4.5:1
    onPrimary: "#FFFFFF", // --primary-foreground
    // White beams vanish on the near-white background, so tint them teal.
    beamColor: "#6DBFC2",
    beamPeak: "0.62",
    beamOpacity: "0.85",
    warmWash: "0.10",
    coolWash: "0.08",
    portraitGlow: "0.4",
    portraitShadow: "#016B6F",
    portraitShadowOpacity: "0.18",
    portraitRim: "0.8",
    // Thermal-camera ramp, cool to hot.
    thermal: ["#6DBFC2", "#9ED2B4", "#FFB900", "#FF7A45"],
    thermalOpacity: 0.38,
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
    ctaTo: "#3F5FA8", // keeps the light button text above 4.5:1
    onPrimary: "#F4F4F5", // --primary-foreground
    beamColor: "#FFFFFF",
    beamPeak: "0.26",
    beamOpacity: "0.9",
    warmWash: "0.10",
    coolWash: "0.14",
    portraitGlow: "0.5",
    portraitShadow: "#000000",
    portraitShadowOpacity: "0.5",
    portraitRim: "0.55",
    thermal: ["#6E95E7", "#7FC8C9", "#FFD600", "#FF7A45"],
    thermalOpacity: 0.42,
  },
} as const;

type Palette = (typeof palettes)[Theme];

// Embedded so the banner stays self-contained after GitHub's image proxy.
const domineFont = fs
  .readFileSync(path.join(process.cwd(), "public", "fonts", "domine-latin.woff2"))
  .toString("base64");
// 440x676 WebP: exactly 2x the displayed size, so it stays sharp on retina screens.
const portrait = fs
  .readFileSync(path.join(process.cwd(), "public", "images", "github-banner-portrait.webp"))
  .toString("base64");

// The portrait frame; the glow, shadow and thermal field are laid out around it.
const frame = { x: 898, y: 42, width: 228, height: 346 } as const;

// A few broad, soft light shafts echoing the WebGL <Beams> hero on the
// homepage. Each drifts and breathes on its own period and phase, so they never
// move as one block. x/width live in the rotated frame; strength scales the
// palette's beam peak.
const beams = [
  { x: 40, width: 280, strength: 0.35, drift: 23, amplitude: 36, pulse: 13 },
  { x: 330, width: 150, strength: 0.5, drift: 31, amplitude: 28, pulse: 19 },
  { x: 610, width: 320, strength: 0.28, drift: 29, amplitude: 44, pulse: 17 },
  { x: 960, width: 180, strength: 0.43, drift: 37, amplitude: 32, pulse: 11 },
] as const;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function mixRamp(ramp: readonly string[], t: number): string {
  const scaled = t * (ramp.length - 1);
  const segment = Math.min(ramp.length - 2, Math.floor(scaled));
  const f = scaled - segment;
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [a, b] = [rgb(ramp[segment]), rgb(ramp[segment + 1])];
  return `#${a
    .map((c, i) =>
      Math.round(c + (b[i] - c) * f)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")
    .toUpperCase()}`;
}

// A pixel field like the image of an MLX90640 thermal camera: heat radiates out
// from the portrait frame, warmest beside its middle and cooler towards the top
// edge, then dissolves. Deterministic, so every render (and every test) matches.
function thermalField(palette: Palette): { cool: string; hot: string } {
  const noise = (x: number, y: number) => {
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  const smooth = (x: number, y: number) =>
    0.5 + 0.25 * Math.sin(x / 47 + Math.cos(y / 61)) + 0.25 * Math.cos(y / 39 - x / 83);
  const pitch = 13;
  const size = 10;
  const cool: string[] = [];
  const hot: string[] = [];

  for (let y = 4; y < 420; y += pitch) {
    for (let x = 740; x < 1200; x += pitch) {
      // Hidden behind the portrait anyway.
      if (
        x > frame.x - 8 &&
        x < frame.x + frame.width &&
        y > frame.y - 8 &&
        y < frame.y + frame.height
      ) {
        continue;
      }
      const cx = x + size / 2;
      const cy = y + size / 2;
      const outsideX = Math.max(frame.x - cx, 0, cx - (frame.x + frame.width));
      const outsideY = Math.max(frame.y - cy, 0, cy - (frame.y + frame.height));
      const edge = Math.exp(-((Math.hypot(outsideX, outsideY) / 85) ** 2));
      const core = Math.exp(-(((cx - 1012) / 260) ** 2 + ((cy - 250) / 150) ** 2));
      const topCool = Math.min(1, 0.45 + cy / 160);
      const heat = Math.min(
        1,
        edge * (0.32 + 0.28 * smooth(x, y) + 0.35 * core) * topCool + (noise(x, y) - 0.5) * 0.1
      );
      if (heat < 0.12) continue;
      // Fade sharply with distance so the field dissolves instead of ending in a block.
      const opacity = palette.thermalOpacity * Math.min(1, heat * 1.15) ** 1.6;
      if (opacity < 0.03) continue;
      const cell = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="${mixRamp(palette.thermal, heat)}" opacity="${opacity.toFixed(2)}" />`;
      (heat > 0.62 ? hot : cool).push(cell);
    }
  }

  return { cool: cool.join("\n    "), hot: hot.join("\n      ") };
}

function createBanner(theme: Theme): string {
  const palette = palettes[theme];
  const name = escapeXml(siteConfig.name);
  const jobTitle = escapeXml(siteConfig.person.jobTitle);
  const school = escapeXml(siteConfig.person.alumniOf[0].name);
  const intro = [
    "I build software that connects AI to the real world:",
    "from LLM agents to thermal cameras.",
  ];
  // Bell-shaped cross-section, so a beam has no visible edge.
  const beamProfile = [
    [0, 0],
    [0.2, 0.12],
    [0.35, 0.55],
    [0.5, 1],
    [0.65, 0.55],
    [0.8, 0.12],
    [1, 0],
  ]
    .map(
      ([offset, level]) =>
        `      <stop offset="${offset}" stop-color="${palette.beamColor}" stop-opacity="${(Number(palette.beamPeak) * level).toFixed(3)}" />`
    )
    .join("\n");
  const beamRects = beams
    .map(
      ({ x, width, strength }, i) =>
        `          <rect class="beam beam-${i}" x="${x}" y="-500" width="${width}" height="1420" fill="url(#beam)" opacity="${strength}" />`
    )
    .join("\n");
  // CSS rather than SMIL, so prefers-reduced-motion can switch it all off.
  const beamKeyframes = beams
    .map(
      ({ strength, drift, amplitude, pulse }, i) => `    .beam-${i} {
      animation:
        beam-drift-${i} ${drift}s ease-in-out -${i * 7}s infinite,
        beam-pulse-${i} ${pulse}s ease-in-out -${i * 5}s infinite;
    }
    @keyframes beam-drift-${i} {
      0%, 100% { transform: translate(-${amplitude}px, 0); }
      50% { transform: translate(${amplitude}px, 0); }
    }
    @keyframes beam-pulse-${i} {
      0%, 100% { opacity: ${(strength * 0.45).toFixed(3)}; }
      50% { opacity: ${strength}; }
    }`
    )
    .join("\n");
  const thermal = thermalField(palette);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420" fill="none" role="img" aria-labelledby="banner-title banner-description" font-family="Domine, Georgia, serif" text-rendering="geometricPrecision">
  <title id="banner-title">${name} — ${jobTitle}</title>
  <desc id="banner-description">Portrait of ${name} with a short professional introduction: ${intro.join(" ")}</desc>
  <style><![CDATA[
    @font-face {
      font-family: 'Domine';
      font-style: normal;
      font-weight: 400 700;
      src: url(data:font/woff2;base64,${domineFont}) format('woff2');
    }
${beamKeyframes}
    .thermal-hot { animation: thermal-pulse 6s ease-in-out infinite; }
    @keyframes thermal-pulse {
      0%, 100% { opacity: 0.75; }
      50% { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .beam, .thermal-hot { animation: none; }
    }
  ]]></style>
  <defs>
    <linearGradient id="frame-gradient" x1="898" y1="42" x2="1126" y2="388" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.accent}" />
      <stop offset="0.5" stop-color="${palette.primarySoft}" />
      <stop offset="1" stop-color="${palette.primary}" />
    </linearGradient>
    <linearGradient id="accent-rule" x1="64" y1="164" x2="152" y2="164" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.accent}" />
      <stop offset="1" stop-color="${palette.primary}" />
    </linearGradient>
    <linearGradient id="cta-gradient" x1="64" y1="318" x2="254" y2="362" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.ctaFrom}" />
      <stop offset="1" stop-color="${palette.ctaTo}" />
    </linearGradient>
    <!-- Gold glint on the top-left corner of the button border, like light catching the edge. -->
    <radialGradient id="cta-glint" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(68 320) scale(70 30)">
      <stop stop-color="${palette.accent}" />
      <stop offset="0.45" stop-color="${palette.accent}" stop-opacity="0.45" />
      <stop offset="1" stop-color="${palette.accent}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="cta-sheen" x1="0" y1="318" x2="0" y2="362" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFFFFF" stop-opacity="0.28" />
      <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="warm-wash" cx="240" cy="90" r="420" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.accent}" stop-opacity="${palette.warmWash}" />
      <stop offset="1" stop-color="${palette.accent}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="cool-wash" cx="1060" cy="420" r="440" gradientUnits="userSpaceOnUse">
      <stop stop-color="${palette.primary}" stop-opacity="${palette.coolWash}" />
      <stop offset="1" stop-color="${palette.primary}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
${beamProfile}
    </linearGradient>
    <!-- Light falls in from the top and fades out along the length of the beams. -->
    <linearGradient id="beam-falloff" x1="720" y1="-60" x2="470" y2="430" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFFFFF" />
      <stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0.7" />
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.3" />
    </linearGradient>
    <mask id="beam-falloff-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="420">
      <rect width="1200" height="420" fill="url(#beam-falloff)" />
    </mask>
    <!-- Dims the beams behind the copy so the text keeps its contrast. -->
    <radialGradient id="beam-dim" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(320 220) scale(430 230)">
      <stop stop-color="#FFFFFF" stop-opacity="0.35" />
      <stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.6" />
      <stop offset="1" stop-color="#FFFFFF" />
    </radialGradient>
    <mask id="beam-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="420">
      <rect width="1200" height="420" fill="url(#beam-dim)" />
    </mask>
    <!-- Blurred copies of shapes fake a glow and a shadow around the portrait. -->
    <filter id="soft-glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="26" />
    </filter>
    <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="170%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <linearGradient id="glass-rim" x1="0" y1="46" x2="0" y2="384" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFFFFF" stop-opacity="${palette.portraitRim}" />
      <stop offset="0.35" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <clipPath id="banner-clip">
      <rect width="1200" height="420" rx="18" />
    </clipPath>
    <clipPath id="portrait-clip">
      <rect x="902" y="46" width="220" height="338" rx="14" />
    </clipPath>
  </defs>

  <rect width="1200" height="420" rx="18" fill="${palette.background}" />
  <g clip-path="url(#banner-clip)">
    <rect width="1200" height="420" fill="url(#warm-wash)" />
    <rect width="1200" height="420" fill="url(#cool-wash)" />
    <g mask="url(#beam-mask)">
      <g opacity="${palette.beamOpacity}" mask="url(#beam-falloff-mask)">
        <g transform="rotate(30 600 210)">
${beamRects}
        </g>
      </g>
    </g>
    ${thermal.cool}
    <g class="thermal-hot">
      ${thermal.hot}
    </g>
  </g>
  <rect x="0.5" y="0.5" width="1199" height="419" rx="18" stroke="${palette.border}" />

  <g>
    <text x="66" y="84" fill="${palette.muted}" font-size="24" font-weight="400">Hi, I&apos;m</text>
    <text x="64" y="146" fill="${palette.primary}" font-size="64" font-weight="700" letter-spacing="-1.8">${name}</text>
    <rect x="64" y="162" width="88" height="4" rx="2" fill="url(#accent-rule)" />
    <text x="64" y="200" fill="${palette.foreground}" font-size="20" font-weight="700">${jobTitle} at ${school}.</text>

    <text x="64" y="244" fill="${palette.muted}" font-size="20">
      <tspan x="64">${escapeXml(intro[0])}</tspan>
      <tspan x="64" dy="30">${escapeXml(intro[1])}</tspan>
    </text>

    <g>
      <rect x="64" y="318" width="192" height="44" rx="10" fill="url(#cta-gradient)" />
      <rect x="64.5" y="318.5" width="191" height="43" rx="9.5" fill="url(#cta-sheen)" stroke="${palette.primary}" stroke-opacity="0.6" />
      <rect x="64.5" y="318.5" width="191" height="43" rx="9.5" stroke="url(#cta-glint)" />
      <text x="92" y="347" fill="${palette.onPrimary}" font-size="15" font-weight="700">View My Work</text>
      <path d="M218 341H232M228 337L232 341L228 345" stroke="${palette.onPrimary}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </g>

  <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${frame.height}" rx="18" fill="url(#frame-gradient)" opacity="${palette.portraitGlow}" filter="url(#soft-glow)" />
  <rect x="908" y="60" width="208" height="340" rx="18" fill="${palette.portraitShadow}" opacity="${palette.portraitShadowOpacity}" filter="url(#soft-shadow)" />
  <rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${frame.height}" rx="18" fill="url(#frame-gradient)" />
  <image
    x="902"
    y="46"
    width="220"
    height="338"
    href="data:image/webp;base64,${portrait}"
    clip-path="url(#portrait-clip)"
    preserveAspectRatio="xMidYMid slice"
  />
  <rect x="902.5" y="46.5" width="219" height="337" rx="13.5" stroke="url(#glass-rim)" />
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
