"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
  interactiveCard,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Award, Trophy, Calendar, ExternalLink, FileBadge, Maximize2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Achievement } from "@/lib/achievements";
import { cn } from "@/lib/utils";

interface AchievementCardProps {
  achievement: Achievement;
}

const getTypeColor = (type: Achievement["type"]) => {
  switch (type) {
    case "certification":
      return "bg-primary/15 text-link";
    case "award":
      return "bg-accent/20 text-foreground";
    case "achievement":
      return "bg-secondary text-secondary-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getTypeIcon = (type: Achievement["type"]) => {
  switch (type) {
    case "certification":
      return <FileBadge className="h-4 w-4" />;
    case "award":
      return <Award className="h-4 w-4" />;
    case "achievement":
      return <Trophy className="h-4 w-4" />;
    default:
      return <Award className="h-4 w-4" />;
  }
};

export function AchievementBadge({ achievement }: AchievementCardProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(getTypeColor(achievement.type), "capitalize select-none")}
    >
      {getTypeIcon(achievement.type)}
      {achievement.type}
    </Badge>
  );
}

export default function AchievementCard({ achievement }: AchievementCardProps) {
  return (
    <Dialog>
      <Card className={cn("group relative cursor-pointer gap-2.5", interactiveCard)}>
        <CardContent className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <AchievementBadge achievement={achievement} />
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 text-sm select-none">
            {achievement.link && (
              <Button variant="link" asChild>
                <Link
                  href={achievement.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 h-auto justify-start !gap-1 !px-0 !py-1"
                >
                  <ExternalLink className="size-4" />
                  Certificate
                  <span className="sr-only">for {achievement.title} (opens in a new tab)</span>
                </Link>
              </Button>
            )}
            <span className="flex flex-nowrap items-center gap-1">
              <Calendar className="size-4" />
              {achievement.date}
            </span>
          </div>
        </CardContent>
        <CardContent className="flex gap-2">
          {achievement.image && (
            <Image
              src={achievement.image.src}
              // Decorative: the issuer is in the text next to it.
              alt=""
              width={40}
              height={40}
              className="border-secondary size-10 shrink-0 rounded-full border object-contain p-0.5"
            />
          )}
          <div className="min-w-0 wrap-anywhere">
            <CardTitle className="text-lg leading-tight text-pretty">{achievement.title}</CardTitle>
            <CardDescription className="text-link font-medium">
              {achievement.issuer}
            </CardDescription>
          </div>
        </CardContent>
        {/* Stretched trigger: covers the whole card so it stays clickable without
              nesting interactive elements. The certificate link above sits on top (z-10). */}
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            aria-label={`View details of ${achievement.title}`}
            className="absolute inset-0 h-auto items-end justify-end rounded-xl p-0 has-[>svg]:p-0"
          >
            <span
              aria-hidden="true"
              className="mr-1 mb-1 flex h-9 items-center px-3 opacity-30 dark:opacity-70"
            >
              <Maximize2 className="h-4 w-4" />
            </span>
          </Button>
        </DialogTrigger>
      </Card>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 pr-6">
            {achievement.image && (
              <Image
                src={achievement.image.src}
                alt=""
                width={36}
                height={36}
                className="border-secondary size-9 shrink-0 rounded-full border object-contain p-0.5"
              />
            )}
            <DialogTitle className="text-left">{achievement.title}</DialogTitle>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <AchievementBadge achievement={achievement} />
            <span className="text-muted-foreground flex items-center gap-1 text-sm">
              <Calendar className="size-4" />
              {achievement.date}
            </span>
          </div>
          <div className="text-link text-left font-medium">{achievement.issuer}</div>
        </DialogHeader>
        {achievement.description && (
          <DialogDescription className="text-left text-base">
            {achievement.description}
          </DialogDescription>
        )}
        {achievement.link && (
          <DialogFooter>
            <div className="flex justify-end">
              <Button asChild>
                <Link href={achievement.link} target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  View Certificate
                </Link>
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
