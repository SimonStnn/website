import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isVideoFile(src: string): boolean {
  return (
    src.toLowerCase().endsWith(".mp4") ||
    src.toLowerCase().endsWith(".webm") ||
    src.toLowerCase().endsWith(".mov")
  );
}

/** Featured projects are the ones with an `order` of 1 through 6 (shown on the home page). */
export function isFeaturedProject(project: { order?: number }): boolean {
  return project.order !== undefined && project.order >= 1 && project.order <= 6;
}

/** First non-video item of a project's media list (used for previews and social images). */
export function getPrimaryImage<T extends { src: string }>(images: T[] | undefined): T | undefined {
  return images?.find((image) => !isVideoFile(image.src));
}
