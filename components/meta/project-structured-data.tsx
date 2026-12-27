import { ProjectJsonLd, BreadcrumbJsonLd } from "@/components/meta/structured-data";
import { siteConfig } from "@/lib/config";
import type { ProjectImage } from "@/lib/projects";
import { defaultOgImage } from "@/lib/metadata";

interface ProjectStructuredDataProps {
  title: string;
  description: string;
  slug: string;
  technologies: string[];
  /** Same image as the page’s og:image; the site image when omitted. */
  image?: ProjectImage;
}

export default function ProjectStructuredData({
  title,
  description,
  slug,
  technologies,
  image,
}: ProjectStructuredDataProps) {
  const domain = siteConfig.url;
  // new URL keeps absolute (external) sources intact.
  const imagePath = new URL(image?.src ?? defaultOgImage.url, domain).toString();

  return (
    <>
      <ProjectJsonLd
        name={title}
        description={description}
        url={`${domain}/projects/${slug}`}
        image={imagePath}
        author={{
          name: siteConfig.author.name,
          url: domain,
        }}
        technologies={technologies}
      />

      <BreadcrumbJsonLd
        items={[
          {
            position: 1,
            name: "Home",
            item: domain,
          },
          {
            position: 2,
            name: "Projects",
            item: `${domain}/projects`,
          },
          {
            position: 3,
            name: title,
            item: `${domain}/projects/${slug}`,
          },
        ]}
      />
    </>
  );
}
