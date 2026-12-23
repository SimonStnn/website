import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

export const siteName = "Software Engineer & AI Portfolio";

export interface OgImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export const defaultOgImage: OgImage = {
  url: "/images/og.jpg",
  width: 1200,
  height: 630,
  alt: `${siteConfig.author.name} - Software Engineer & AI`,
};

interface PageMetadataOptions {
  /** Page title; the root layout template adds the site name suffix. */
  title: string;
  description: string;
  /** Path relative to `metadataBase`, e.g. `/projects`. Used for canonical and og:url. */
  path: string;
  image?: OgImage;
}

/**
 * Per-page metadata with its own canonical URL, Open Graph and Twitter data.
 * Next merges metadata shallowly: a page without its own `openGraph` would otherwise
 * inherit the home page's og:url and og:title from the root layout.
 */
export function pageMetadata({ title, description, path, image }: PageMetadataOptions): Metadata {
  const fullTitle = `${title} | ${siteConfig.name}`;
  const images = [image ?? defaultOgImage];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName,
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
  };
}
