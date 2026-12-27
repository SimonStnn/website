import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { defaultOgImage, siteName } from "@/lib/metadata";

const title = "Page Not Found";
const description = "The page you are looking for doesn't exist or has been moved.";

// Not pageMetadata(): there is no canonical path. Without its own openGraph and twitter data this
// page would inherit those of the home page.
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    siteName,
    title: `${title} | ${siteConfig.name}`,
    description,
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${siteConfig.name}`,
    description,
    images: [defaultOgImage.url],
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-4 text-6xl font-bold">404</h1>
      <h2 className="mb-6 text-2xl font-semibold">{title}</h2>
      <p className="text-muted-foreground mb-8 max-w-md text-lg">{description}</p>
      <Button asChild>
        <Link href="/">Return to Home</Link>
      </Button>
    </div>
  );
}
