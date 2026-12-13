import { NextResponse } from "next/server";

import { siteConfig } from "@/lib/config";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createBanner(): string {
  const name = escapeXml(siteConfig.name.toUpperCase());
  const role = escapeXml(siteConfig.person.jobTitle.toUpperCase());

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="280" viewBox="0 0 1200 280" fill="none" role="img" aria-labelledby="banner-title banner-description">
  <title id="banner-title">${name} — ${role}</title>
  <desc id="banner-description">A dark, colourful developer banner with technology badges and a small code terminal.</desc>
  <defs>
    <linearGradient id="background" x1="40" y1="20" x2="1160" y2="280" gradientUnits="userSpaceOnUse">
      <stop stop-color="#070B19" />
      <stop offset="0.52" stop-color="#11152F" />
      <stop offset="1" stop-color="#241747" />
    </linearGradient>
    <linearGradient id="accent" x1="56" y1="100" x2="480" y2="150" gradientUnits="userSpaceOnUse">
      <stop stop-color="#67E8F9" />
      <stop offset="1" stop-color="#C084FC" />
    </linearGradient>
    <radialGradient id="cyan-glow" cx="0" cy="0" r="1" gradientTransform="translate(1080 10) rotate(130) scale(350 420)" gradientUnits="userSpaceOnUse">
      <stop stop-color="#22D3EE" stop-opacity="0.2" />
      <stop offset="1" stop-color="#22D3EE" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="violet-glow" cx="0" cy="0" r="1" gradientTransform="translate(410 310) rotate(-90) scale(250 450)" gradientUnits="userSpaceOnUse">
      <stop stop-color="#A855F7" stop-opacity="0.18" />
      <stop offset="1" stop-color="#A855F7" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" stroke="#94A3B8" stroke-opacity="0.07" />
    </pattern>
    <clipPath id="rounded-corners">
      <rect x="1" y="1" width="1198" height="278" rx="26" />
    </clipPath>
    <filter id="terminal-shadow" x="730" y="10" width="460" height="270" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#020617" flood-opacity="0.5" />
    </filter>
  </defs>

  <g clip-path="url(#rounded-corners)">
    <rect width="1200" height="280" fill="url(#background)" />
    <rect width="1200" height="280" fill="url(#grid)" />
    <rect width="1200" height="280" fill="url(#cyan-glow)" />
    <rect width="1200" height="280" fill="url(#violet-glow)" />

    <g stroke="#67E8F9" stroke-linecap="round" opacity="0.65">
      <path d="M704 43V53M699 48H709" />
      <path d="M1161 239V247M1157 243H1165" />
    </g>
    <g fill="#C084FC" opacity="0.7">
      <circle cx="675" cy="229" r="2" />
      <circle cx="742" cy="94" r="1.5" />
      <circle cx="1164" cy="35" r="2" />
    </g>

    <g font-family="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
      <rect x="56" y="36" width="326" height="34" rx="17" fill="#10B981" fill-opacity="0.09" stroke="#34D399" stroke-opacity="0.35" />
      <circle cx="75" cy="53" r="4" fill="#34D399" />
      <circle cx="75" cy="53" r="8" stroke="#34D399" stroke-opacity="0.2" />
      <text x="90" y="58" fill="#A7F3D0" font-size="11.5" font-weight="700" letter-spacing="1.25">OPEN TO INTERNSHIPS &amp; JUNIOR ROLES</text>

      <text x="54" y="130" fill="#F8FAFC" font-size="52" font-weight="800" letter-spacing="-1.6">${name}</text>
      <text x="57" y="161" fill="url(#accent)" font-size="17" font-weight="700" letter-spacing="2.1">${role}</text>
      <text x="57" y="194" fill="#A8B3C7" font-size="16">Building useful things with code, AI &amp; a little curiosity.</text>

      <g font-size="13" font-weight="600">
        <rect x="56" y="218" width="132" height="34" rx="10" fill="#0F172A" fill-opacity="0.8" stroke="#334155" />
        <circle cx="74" cy="235" r="4" fill="#67E8F9" />
        <text x="86" y="240" fill="#E2E8F0">TypeScript</text>

        <rect x="200" y="218" width="116" height="34" rx="10" fill="#0F172A" fill-opacity="0.8" stroke="#334155" />
        <circle cx="218" cy="235" r="4" fill="#C084FC" />
        <text x="230" y="240" fill="#E2E8F0">Next.js</text>

        <rect x="328" y="218" width="108" height="34" rx="10" fill="#0F172A" fill-opacity="0.8" stroke="#334155" />
        <circle cx="346" cy="235" r="4" fill="#FBBF24" />
        <text x="358" y="240" fill="#E2E8F0">Python</text>

        <rect x="448" y="218" width="124" height="34" rx="10" fill="#0F172A" fill-opacity="0.8" stroke="#334155" />
        <circle cx="466" cy="235" r="4" fill="#34D399" />
        <text x="478" y="240" fill="#E2E8F0">AI / LLMs</text>
      </g>
    </g>

    <g transform="rotate(1.5 957 140)" filter="url(#terminal-shadow)">
      <rect x="778" y="35" width="366" height="194" rx="18" fill="#C084FC" fill-opacity="0.08" />
      <rect x="770" y="43" width="374" height="194" rx="18" fill="#080D1D" fill-opacity="0.96" stroke="#CBD5E1" stroke-opacity="0.18" />
      <path d="M770 80H1144" stroke="#CBD5E1" stroke-opacity="0.12" />
      <circle cx="792" cy="62" r="4" fill="#FB7185" />
      <circle cx="808" cy="62" r="4" fill="#FBBF24" />
      <circle cx="824" cy="62" r="4" fill="#34D399" />
      <text x="957" y="66" text-anchor="middle" fill="#64748B" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" font-size="11">simon.ts</text>

      <g xml:space="preserve" font-family="ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace" font-size="14">
        <text x="794" y="108"><tspan fill="#C084FC">const</tspan><tspan fill="#67E8F9"> simon </tspan><tspan fill="#CBD5E1">= {</tspan></text>
        <text x="812" y="132"><tspan fill="#A5B4FC">builds</tspan><tspan fill="#CBD5E1">: [</tspan><tspan fill="#86EFAC">&quot;web&quot;, &quot;AI tools&quot;</tspan><tspan fill="#CBD5E1">],</tspan></text>
        <text x="812" y="156"><tspan fill="#A5B4FC">fuel</tspan><tspan fill="#CBD5E1">: </tspan><tspan fill="#86EFAC">&quot;curiosity&quot;</tspan><tspan fill="#CBD5E1">,</tspan></text>
        <text x="812" y="180"><tspan fill="#A5B4FC">status</tspan><tspan fill="#CBD5E1">: </tspan><tspan fill="#86EFAC">&quot;shipping&quot;</tspan><tspan fill="#CBD5E1">,</tspan></text>
        <text x="794" y="204" fill="#CBD5E1">};</text>
      </g>
      <rect x="1090" y="193" width="30" height="3" rx="1.5" fill="#34D399" fill-opacity="0.7" />
    </g>
  </g>

  <rect x="1" y="1" width="1198" height="278" rx="26" stroke="#E2E8F0" stroke-opacity="0.14" />
</svg>`;
}

export function GET() {
  return new NextResponse(createBanner(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
