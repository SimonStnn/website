import "./globals.css";
import type { Metadata } from "next";
import { Cormorant_Garamond, Domine, Geist_Mono } from "next/font/google";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { ContactDialogProvider } from "@/components/contact-dialog";
import Analytics from "@/components/meta/analytics";
import { PersonJsonLd } from "@/components/meta/structured-data";
import { ThemeProvider } from "next-themes";
import { siteConfig } from "@/lib/config";
import { defaultOgImage, siteName } from "@/lib/metadata";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";

// Self-hosted at build time by next/font (no render-blocking request to Google Fonts).
const domine = Domine({
  variable: "--font-domine",
  subsets: ["latin"],
});

// Classic display serif for headings (variable font, so no weight list needed).
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
});

// Only used for code blocks: don't preload it on every page.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    template: `%s | ${siteConfig.name}`,
    default: `${siteConfig.author.name}`,
  },
  description: siteConfig.description,
  keywords: [
    siteConfig.author.name,
    "Software Engineer",
    "AI",
    "Artificial Intelligence",
    "Machine Learning",
    "Developer",
    "Portfolio",
    "Full Stack",
    "TypeScript",
  ],
  authors: [{ name: siteConfig.author.name }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName,
    title: `${siteConfig.name} | Software Engineer & AI`,
    description: siteConfig.description,
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `Software Engineer & AI | ${siteConfig.name}`,
    description: siteConfig.description,
    images: [defaultOgImage.url],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: "Yr7tvEhqrFxE-am7WS4b7RiQJhy_F9grOg12XEhHtLw",
  },
  other: {
    "llms-txt": `${siteConfig.url}/llms.txt`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${domine.variable} ${cormorant.variable} ${geistMono.variable} motion-safe:scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* AI agent discovery: structured site info for LLMs */}
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="LLM-readable site information"
        />
        <PersonJsonLd
          name={siteConfig.author.name}
          url={siteConfig.url}
          sameAs={[siteConfig.social.linkedin, siteConfig.social.github]}
          jobTitle={siteConfig.person.jobTitle}
          homeCountry={siteConfig.location.country}
          worksFor={siteConfig.person.worksFor}
          alumniOf={siteConfig.person.alumniOf}
          hasCredential={siteConfig.person.hasCredential}
          knowsAbout={siteConfig.person.knowsAbout}
          email={siteConfig.author.email}
        />
      </head>
      <body className={`flex min-h-screen flex-col antialiased`}>
        <ConsentProvider>
          <Analytics />
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <ContactDialogProvider>
              <a
                // Skip to main content link for screen readers
                href="#main-content"
                className="focus:bg-primary focus:text-primary-foreground sr-only [--ring:var(--ring-on-primary)] focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-8 focus:py-2 focus:shadow-lg"
              >
                Skip to main content
              </a>
              {/* Fixed at the bottom of the screen, but early in the tab order. */}
              <CookieBanner />
              <Header className="sticky top-0 z-40" />
              {/* tabIndex: receives focus from the skip link and after a cookie choice. */}
              <main id="main-content" tabIndex={-1} className="flex-grow outline-none">
                {children}
              </main>
              <Footer />
            </ContactDialogProvider>
          </ThemeProvider>
        </ConsentProvider>
      </body>
    </html>
  );
}
