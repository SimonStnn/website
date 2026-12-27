import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjects, getProjectBySlug } from "@/lib/projects";
import ProjectStructuredData from "@/components/meta/project-structured-data";
import RelatedProjects from "@/components/related-projects";
import { AutoplayVideo } from "@/components/autoplay-video";
import {
  Carousel,
  CarouselContent,
  CarouselCounter,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, SquareArrowOutUpRight } from "lucide-react";
import { cn, getPrimaryImage, isVideoFile } from "@/lib/utils";
import { pageMetadata } from "@/lib/metadata";

type ProjectPageProps = { params: Promise<{ slug: string }> };

/** Media width inside the `max-w-4xl` container (56rem = 896px). */
const MEDIA_SIZES = "(min-width: 896px) 896px, 100vw";

// The project set is fully known at build time: unknown slugs are a 404 without rendering.
export const dynamicParams = false;

// Generate static params for all projects at build time
export async function generateStaticParams() {
  const projects = await getProjects();

  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  // Project media has arbitrary dimensions: pass none rather than a wrong 1200x630.
  const primaryImage = project.cover ?? getPrimaryImage(project.images);

  return pageMetadata({
    title: project.title,
    description: project.shortDescription || `Details about ${project.title}.`,
    path: `/projects/${project.slug}`,
    image: primaryImage
      ? { url: primaryImage.src, alt: primaryImage.alt || `${project.title} screenshot` }
      : undefined,
  });
}

/**
 * @param isFirst first slide: the only one that loads eagerly. Embla renders every slide;
 *   videos only play (and download) while visible, see AutoplayVideo.
 */
function renderMediaContent(src: string, alt: string, isFirst: boolean, isSingleImage = false) {
  const videoClasses = isSingleImage
    ? "h-full w-full object-cover"
    : "text-muted-foreground bg-muted/80 h-full w-full rounded-md object-contain";

  const imageClasses = isSingleImage
    ? "h-full w-full object-contain"
    : "text-muted-foreground bg-muted/80 h-full w-full rounded-md object-contain";

  if (isVideoFile(src)) {
    return (
      <AutoplayVideo src={src} aria-label={alt} controls eager={isFirst} className={videoClasses}>
        Your browser does not support the video tag.
      </AutoplayVideo>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1200}
      height={675}
      sizes={MEDIA_SIZES}
      className={imageClasses}
      preload={isFirst}
    />
  );
}

function ImageCaption({ alt }: { alt: string }) {
  return <p className="text-muted-foreground mt-2 text-center text-sm text-balance">{alt}</p>;
}

function ActionButtons({ demoUrl, githubUrl }: { demoUrl?: string; githubUrl?: string }) {
  if (!demoUrl && !githubUrl) return null;

  return (
    <div className="mt-8 flex flex-wrap gap-4">
      {demoUrl && (
        <Button size="lg" asChild>
          <Link href={demoUrl} target="_blank" rel="noopener noreferrer">
            Live Demo
            <SquareArrowOutUpRight />
          </Link>
        </Button>
      )}
      {githubUrl && (
        <Button size="lg" variant="secondary" asChild>
          <Link href={githubUrl} target="_blank" rel="noopener noreferrer">
            View Code
            <SquareArrowOutUpRight />
          </Link>
        </Button>
      )}
    </div>
  );
}

function ProjectContent({
  contentHtml,
  technologies,
}: {
  contentHtml: string;
  technologies: string[];
}) {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <div className="max-w-[52ch]" dangerouslySetInnerHTML={{ __html: contentHtml }} />

      <h2 className="mt-8 mb-4 text-2xl font-bold">Technologies Used</h2>
      <ul className="mb-8 flex flex-wrap gap-2">
        {technologies.map((tech) => (
          <Badge key={tech} variant="secondary" asChild>
            <li>{tech}</li>
          </Badge>
        ))}
      </ul>
    </div>
  );
}

function GradientContainer(props: { className?: string; children?: React.ReactNode }) {
  return (
    <div
      className={cn(
        "relative before:absolute before:size-full",
        "inset-1 pr-2 pb-2 before:-inset-1 before:-z-10",
        "before:from-accent before:via-muted before:to-primary before:bg-gradient-to-br",
        "aspect-video before:rounded-lg"
      )}
    >
      <div className={cn("bg-muted/60 inset-1 h-full w-full rounded-md", props.className)}>
        {props.children}
      </div>
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjects()]);

  if (!project) {
    notFound();
  }

  const singleMedia = project.images.length === 1 ? project.images[0] : undefined;
  const singleMediaAlt = singleMedia?.alt || `Screenshot of ${project.title}`;

  return (
    <>
      <section className="px-4 py-16 md:px-6">
        <div className="container mx-auto max-w-4xl">
          <ProjectStructuredData
            title={project.title}
            description={project.shortDescription}
            slug={project.slug}
            technologies={project.technologies}
            image={project.cover ?? getPrimaryImage(project.images)}
          />
          <Button variant="link" className="mb-6 !px-0" asChild>
            <Link href="/projects" className="text-link">
              <ArrowLeft />
              Back to All Projects
            </Link>
          </Button>
          <h1 className="mb-6 text-4xl font-bold">{project.title}</h1>
          {project.images.length > 1 && (
            <Carousel
              className="w-full overflow-hidden rounded-md"
              opts={{ loop: true }}
              aria-label={`Images and videos of ${project.title}`}
            >
              <CarouselContent>
                {project.images.map((image, index) => {
                  const alt = image.alt || `${project.title} screenshot ${index + 1}`;

                  return (
                    <CarouselItem
                      key={image.src}
                      aria-label={`${index + 1} of ${project.images.length}`}
                    >
                      <GradientContainer>
                        {renderMediaContent(image.src, alt, index === 0)}
                      </GradientContainer>
                      <ImageCaption alt={alt} />
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
              {/* Below the media: on top of it, they cover the play button of a video on phones. */}
              <div className="mt-3 flex items-center justify-center gap-4 pb-1">
                <CarouselPrevious className="static size-11 translate-y-0" />
                <CarouselCounter />
                <CarouselNext className="static size-11 translate-y-0" />
              </div>
            </Carousel>
          )}
          {singleMedia && (
            <>
              <div className="aspect-video overflow-hidden rounded-lg">
                <GradientContainer>
                  {renderMediaContent(singleMedia.src, singleMediaAlt, true, true)}
                </GradientContainer>
              </div>
              <ImageCaption alt={singleMediaAlt} />
            </>
          )}
          <ProjectContent contentHtml={project.contentHtml} technologies={project.technologies} />
          <ActionButtons demoUrl={project.demoUrl} githubUrl={project.githubUrl} />
        </div>
      </section>
      {/* Add related projects section */}
      <hr />
      <div className="px-4 py-8 md:px-6">
        <RelatedProjects
          currentProject={project}
          allProjects={projects}
          className="container mx-auto max-w-4xl"
        />
      </div>
    </>
  );
}
