import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { webhookConfig } from "@/middleware/config";
import { appConfig } from "@/lib/config";

const WEBHOOK_TIMEOUT_MS = 3000;

export function proxy(request: NextRequest, event: NextFetchEvent) {
  // Add a response header to track that the request went through our middleware
  // Only in development to avoid leaking information in production
  const response = NextResponse.next();
  if (appConfig.isDevelopment) {
    response.headers.set("x-middleware-processed", "true");
  }

  // The URL is validated once in middleware/config.ts; `enabled` is only true with a valid URL.
  if (!webhookConfig.enabled || !webhookConfig.url) {
    return response;
  }

  const content =
    `-# *${new Date().toLocaleDateString("nl-BE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Brussels",
    })}*\n` + `**\`${request.method.padStart(6)}\`**: \`${request.nextUrl.href}\`\n`;

  // Send request information to the webhook in the background so it never blocks the response.
  event.waitUntil(
    fetch(webhookConfig.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    })
      .then(() => undefined)
      .catch((error) => {
        console.error("Error sending to webhook:", error);
      })
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static, _next/image (build output and image optimization)
     * - images, fonts (public asset folders)
     * - favicon.ico, robots.txt, sitemap.xml, site.webmanifest (metadata files)
     * - any path containing a file extension (other public files)
     * and skip router prefetch requests.
     */
    {
      source:
        "/((?!api|_next/static|_next/image|images|fonts|favicon.ico|robots.txt|sitemap.xml|site.webmanifest|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
