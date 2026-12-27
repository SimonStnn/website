import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import SocialLink from "@/components/social-link";
import Copyright from "@/components/copyright";
import { siteConfig } from "@/lib/config";
import { FileDownloadIcon, GitHubIcon, LinkedInIcon } from "@/components/icons";
import { Mail as MailIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { EmailCopyButton } from "@/components/email-copy-button";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { footerLegalLinks, footerNavigation, type NavLink } from "@/lib/navigation";

interface FooterProps {
  className?: string;
}

function FooterNavLink({ link, size }: { link: NavLink; size?: "sm" }) {
  return (
    <Button variant="link" size={size} asChild>
      <Link
        href={link.href}
        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="text-primary-foreground/80 hover:text-primary-foreground w-full justify-start !p-0 transition-colors"
      >
        {link.label}
      </Link>
    </Button>
  );
}

export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        "bg-primary dark:bg-primary/30 text-primary-foreground w-full [--ring:var(--ring-on-primary)]",
        className
      )}
    >
      <Separator className="from-accent via-muted to-primary bg-gradient-to-r" />
      <div className="container mx-auto grid max-w-6xl grid-cols-1 gap-8 px-8 py-12 md:grid-cols-5">
        {/* Name and Description */}
        <div className="flex flex-col gap-3 md:col-span-3">
          <Link href="/" className="text-xl font-bold">
            {siteConfig.name}
          </Link>
          <p className="text-primary-foreground/90">
            Software Engineering & AI student building scalable software solutions.
          </p>
          <p className="text-primary-foreground/90 text-sm">
            Currently studying at Ghent University, with a focus on AI applications and modern
            software development practices.
          </p>
        </div>

        {/* Quick links. On phones the header menu has the section links, so only the legal links
            (which are nowhere else) stay visible, below the contact links. */}
        <div className="order-last md:order-none">
          <h3 className="mb-3 hidden font-semibold md:block">Navigate</h3>
          <ul className="hidden space-y-0 text-sm md:block">
            {footerNavigation.map((link) => (
              <li key={link.href}>
                <FooterNavLink link={link} />
              </li>
            ))}
          </ul>
          <Separator className="bg-primary-foreground/25 my-1 hidden bg-none md:block" />
          <ul className="flex flex-wrap gap-x-6 text-sm md:block">
            <li>
              <FooterNavLink link={footerLegalLinks.privacy} size="sm" />
            </li>
            <li>
              <CookieSettingsButton />
            </li>
            <li>
              <FooterNavLink link={footerLegalLinks.sitemap} size="sm" />
            </li>
          </ul>
        </div>

        {/* Contact Links */}
        <div>
          <h3 id="contact" className="mb-3 font-semibold">
            Connect
          </h3>
          <ul>
            <li>
              <Button
                variant="link"
                className="text-primary-foreground/80 hover:text-primary-foreground w-full justify-start !px-0"
                asChild
              >
                <SocialLink
                  href={siteConfig.social.linkedin}
                  ariaLabel="LinkedIn"
                  label="LinkedIn"
                  icon={LinkedInIcon}
                />
              </Button>
            </li>
            <li>
              <Button
                variant="link"
                className="text-primary-foreground/80 hover:text-primary-foreground w-full justify-start !px-0"
                asChild
              >
                <SocialLink
                  href={siteConfig.social.github}
                  ariaLabel="Github"
                  label="Github"
                  icon={GitHubIcon}
                />
              </Button>
            </li>
            <li className="flex items-center">
              <Button
                variant="link"
                className="text-primary-foreground/80 hover:text-primary-foreground grow justify-start !px-0"
                asChild
              >
                {/* Plain link: SocialLink always opens a new tab, which is wrong for mailto: */}
                <a
                  href={`mailto:${siteConfig.author.email}`}
                  aria-label="Email"
                  className="hover:text-link transition-colors"
                >
                  <MailIcon className="size-6" />
                  <span>Email</span>
                </a>
              </Button>
              <EmailCopyButton className="text-primary-foreground/80 hover:text-primary-foreground" />
            </li>
            <li>
              <Button
                variant="link"
                className="text-primary-foreground/80 hover:text-primary-foreground w-full justify-start !px-0"
                asChild
              >
                <SocialLink
                  href="/download/resume.pdf"
                  ariaLabel="Download Resume"
                  label="Resume"
                  icon={FileDownloadIcon}
                  download="Stijnen Simon resume.pdf"
                />
              </Button>
            </li>
          </ul>
        </div>
      </div>
      <Separator className="from-accent via-muted to-primary bg-gradient-to-r" />
      <Copyright className="text-primary-foreground/80 mx-auto py-6 text-center text-sm md:text-base" />
    </footer>
  );
}

export default Footer;
