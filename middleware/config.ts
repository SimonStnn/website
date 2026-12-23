/**
 * Middleware configuration
 *
 * Configure webhook settings and other middleware-related options.
 * This is the single place where the webhook URL is validated; `proxy.ts`
 * only checks whether a usable URL is configured.
 */

/**
 * Validate a raw webhook URL. Returns the URL when it is a valid HTTPS URL,
 * otherwise logs why and returns null so the webhook stays disabled.
 */
export function validateWebhookUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch (error) {
    console.error("Invalid webhook URL:", error);
    return null;
  }

  if (url.protocol !== "https:") {
    console.warn("Webhook URL must use HTTPS protocol for security");
    return null;
  }

  return raw;
}

const webhookRequested = process.env.WEBHOOK_ENABLED === "true";
const webhookUrl = validateWebhookUrl(process.env.WEBHOOK_URL);

if (webhookRequested && !process.env.WEBHOOK_URL) {
  console.warn("WEBHOOK_ENABLED is true but WEBHOOK_URL is not set, webhook disabled");
}

// Webhook configuration - Disabled by default for security
export const webhookConfig = {
  url: webhookUrl,
  // Only enabled when explicitly requested AND a valid HTTPS URL is configured
  enabled: webhookRequested && webhookUrl !== null,
  includeHeaders: ["user-agent", "referer", "accept", "accept-language", "x-forwarded-for"],
};
