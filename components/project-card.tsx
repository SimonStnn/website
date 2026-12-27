import { CodeXml } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  interactiveCard,
} from "@/components/ui/card";
import { cn, getPrimaryImage } from "@/lib/utils";
import { Project } from "@/lib/projects";
import TechnologyBadges from "@/components/technology-badges";

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const heroimg = project.cover ?? getPrimaryImage(project.images);

  return (
    <Card className={cn("group relative overflow-hidden pt-0", interactiveCard)}>
      <CardHeader
        className={cn(
          "from-accent via-muted to-primary bg-gradient-to-br",
          "flex h-48 items-center justify-center px-1 pt-1",
          "text-muted-foreground",
          "transition-all group-hover:p-0"
        )}
      >
        {heroimg ? (
          <Image
            src={heroimg.src}
            alt={heroimg.alt}
            width={400}
            height={225}
            className="bg-muted/60 h-full w-full rounded-t-md object-cover transition-all group-hover:rounded-t-lg"
          />
        ) : (
          <div className="bg-muted/60 flex h-full w-full items-center justify-center rounded-t-md transition-all group-hover:rounded-t-lg">
            <CodeXml
              aria-hidden="true"
              className="text-link size-14 opacity-70"
              strokeWidth={1.25}
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="grow">
        <h3 className="mb-1 font-sans text-lg leading-tight font-semibold tracking-normal">
          {/* Stretched link: the ::after covers the whole card, so a click anywhere opens the project. */}
          <Link
            href={`/projects/${project.slug}`}
            className="focus-visible:after:ring-ring after:absolute after:inset-0 after:rounded-xl focus-visible:outline-hidden focus-visible:after:ring-[3px] focus-visible:after:ring-inset"
          >
            {project.title}
          </Link>
        </h3>
        <CardDescription title={project.shortDescription}>
          {project.shortDescription}
        </CardDescription>
      </CardContent>
      <CardContent className="-my-2">
        <TechnologyBadges technologies={project.technologies} />
      </CardContent>
      <CardFooter>
        {/* Same target as the title link, which keyboard and screen reader users already get. */}
        <Button variant="secondary" size="sm" className="z-10 w-full" asChild>
          <Link href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden="true">
            View Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
