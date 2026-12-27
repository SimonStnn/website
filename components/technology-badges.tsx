import { Badge } from "@/components/ui/badge";

/** Enough for one or two rows on a card. */
const MAX_BADGES = 5;

/** The main technologies of a project as badges that wrap, and how many more there are. */
export default function TechnologyBadges({ technologies }: { technologies: string[] }) {
  // "+1 more" takes as much room as the badge itself.
  const count = technologies.length === MAX_BADGES + 1 ? technologies.length : MAX_BADGES;
  const rest = technologies.slice(count);

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {technologies.slice(0, count).map((tech) => (
        <Badge variant="secondary" key={tech} asChild>
          <li>{tech}</li>
        </Badge>
      ))}
      {rest.length > 0 && (
        <li className="text-muted-foreground text-xs">
          +{rest.length} more
          <span className="sr-only">: {rest.join(", ")}</span>
        </li>
      )}
    </ul>
  );
}
