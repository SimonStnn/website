import type { ElementType } from "react";
import {
  Home,
  User,
  Briefcase,
  FolderOpen,
  Star,
  LayoutGrid,
  Zap,
  Trophy,
  Mail,
} from "lucide-react";

/** A single navigable link. */
export interface NavLink {
  label: string;
  href: string;
  description?: string;
  icon?: ElementType;
  /** Opens in a new tab (adds target="_blank" + rel="noopener noreferrer"). */
  external?: boolean;
}

/** A top-level entry in the main (header) navigation. */
export interface NavigationItem {
  label: string;
  href?: string;
  /** Non-link action handled by the header (e.g. opening the contact dialog). */
  action?: "contact";
  icon?: ElementType;
  items?: NavLink[];
}

const home: NavLink = { label: "Home", href: "/#home", icon: Home };
const about: NavLink = { label: "About", href: "/#about", icon: User };
const experience: NavLink = { label: "Experience", href: "/#experience", icon: Briefcase };
const featuredProjects: NavLink = {
  label: "Featured Projects",
  href: "/#projects",
  icon: Star,
  description: "Browse my featured projects.",
};
const allProjects: NavLink = {
  label: "All Projects",
  href: "/projects",
  icon: LayoutGrid,
  description: "Browse all my projects.",
};
const skills: NavLink = { label: "Skills", href: "/#skills", icon: Zap };
const achievements: NavLink = { label: "Achievements", href: "/#achievements", icon: Trophy };
const documentation: NavLink = {
  label: "Documentation",
  href: "https://docs.simon.stijnen.be/",
  external: true,
};

/** Main navigation used by the header (desktop menu and mobile sheet). */
export const mainNavigation: NavigationItem[] = [
  home,
  about,
  experience,
  { label: "Projects", icon: FolderOpen, items: [featuredProjects, allProjects] },
  skills,
  achievements,
  { label: "Contact", action: "contact", icon: Mail },
];

/** Primary links in the footer "Navigate" column. */
export const footerNavigation: NavLink[] = [
  about,
  experience,
  { ...featuredProjects, label: "Projects", description: undefined },
  achievements,
  documentation,
];

/** Secondary (legal/meta) links in the footer, rendered below a separator. */
export const footerLegalLinks = {
  privacy: { label: "Privacy", href: "/privacy" },
  sitemap: { label: "Sitemap", href: "/sitemap.xml", external: true },
} satisfies Record<string, NavLink>;
