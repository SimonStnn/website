import { defaultOgImage, pageMetadata, siteName } from "@/lib/metadata";
import { siteConfig } from "@/lib/config";

describe("defaultOgImage", () => {
  it("points to the 1200x630 site image", () => {
    expect(defaultOgImage).toMatchObject({ url: "/images/og.jpg", width: 1200, height: 630 });
    expect(defaultOgImage.alt).toContain(siteConfig.author.name);
  });
});

describe("pageMetadata", () => {
  const base = { title: "Projects", description: "All projects.", path: "/projects" };

  it("keeps the bare title for the layout template", () => {
    expect(pageMetadata(base).title).toBe("Projects");
  });

  it("sets description and canonical URL", () => {
    const metadata = pageMetadata(base);

    expect(metadata.description).toBe("All projects.");
    expect(metadata.alternates?.canonical).toBe("/projects");
  });

  it("builds Open Graph data with the full title and page URL", () => {
    expect(pageMetadata(base).openGraph).toEqual({
      type: "website",
      locale: "en_US",
      siteName,
      url: "/projects",
      title: `Projects | ${siteConfig.name}`,
      description: "All projects.",
      images: [defaultOgImage],
    });
  });

  it("builds a large-image Twitter card", () => {
    expect(pageMetadata(base).twitter).toEqual({
      card: "summary_large_image",
      title: `Projects | ${siteConfig.name}`,
      description: "All projects.",
      images: [defaultOgImage.url],
    });
  });

  it("uses a custom image instead of the default", () => {
    const image = { url: "/images/projects/a/shot.jpg", alt: "Shot" };
    const metadata = pageMetadata({ ...base, image });

    expect(metadata.openGraph?.images).toEqual([image]);
    expect(metadata.twitter?.images).toEqual(["/images/projects/a/shot.jpg"]);
  });
});
