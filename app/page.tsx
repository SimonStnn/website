import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getFeaturedProjects, getProjectBySlug } from "@/lib/projects";
import { getAchievements } from "@/lib/achievements";
import { Button } from "@/components/ui/button";
import ResumeDownloadButton from "@/components/cv/resume-download-button";
import { ContactButton } from "@/components/contact-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import ProjectCard from "@/components/project-card";
import AchievementCard from "@/components/achievement-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Timeline from "@/components/timeline";
import { cn } from "@/lib/utils";
import SocialLink from "@/components/social-link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { SkillsDataTable } from "@/components/skills-data-table";
import { siteConfig } from "@/lib/config";
import { getSkills } from "@/lib/skills";
import { Separator } from "@/components/ui/separator";
import { BeamsBackground } from "@/components/beams-background";
import ShinyText from "@/components/ShinyText";
import { workExperience, education } from "@/lib/data/experience";
import { softSkills } from "@/lib/data/resume";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const projects = await getFeaturedProjects();
  const achievements = await getAchievements();
  const skills = await getSkills();
  const popALoonUsers = (await getProjectBySlug("pop-a-loon"))?.activeUsers;

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Hero Section */}
      <BeamsBackground
        beamWidth={3}
        beamHeight={30}
        beamNumber={20}
        lightColor="#e2c275"
        lightThemeLightColor="#fff1cf"
        speed={2}
        noiseIntensity={1}
        scale={0.2}
        rotation={26}
      />
      <div className="container mx-auto flex flex-col justify-center gap-4 px-6 py-10 md:flex-row md:items-center md:gap-12 lg:w-4/5">
        <aside className="">
          <div
            className={cn(
              "relative ml-auto hidden h-[400px] w-[250px] md:block",
              "transition-transform duration-700 ease-in-out hover:-rotate-4"
            )}
          >
            <span
              className={cn(
                "from-accent via-secondary to-primary pointer-events-none absolute -inset-1 -z-10 rounded-xl bg-gradient-to-br shadow-2xl"
              )}
            />
            <Image
              src="/images/hero.jpg"
              alt="Portrait of Simon Stijnen, Software Engineering and AI student"
              fill
              sizes="(min-width: 768px) 250px, 0px"
              className={cn(
                "rounded-lg bg-transparent object-cover shadow-lg",
                "transition-transform duration-700 ease-in-out hover:-rotate-4"
              )}
              loading="eager"
            />
          </div>
        </aside>
        <section id="home" className="hero-in flex flex-col space-y-4 py-24">
          <h1 className="text-5xl font-bold md:text-7xl">
            Hi, I&apos;m{" "}
            <ShinyText
              text="Simon Stijnen"
              speed={2}
              delay={0}
              color="var(--hero-name)"
              halo="var(--hero-halo)"
              shineColor="var(--accent)"
              spread={120}
              direction="left"
              yoyo={false}
              pauseOnHover={false}
              disabled={false}
            />
          </h1>
          <p className="">
            <b>Software Engineering & AI student</b> at Ghent University.
          </p>
          <Separator />
          <p className="text-xl text-pretty md:text-xl">
            With over 5 years of hands-on experience, I craft scalable, maintainable software
            solutions that integrate AI, IoT, and automation to solve real-world problems—from
            LLM-powered workflow tools to thermal monitoring systems. Passionate about turning ideas
            into efficient code that performs under pressure.
          </p>
          <div className="flex items-center gap-4">
            <span className="mr-auto flex items-center gap-2">
              <MapPin className="text-primary -mr-1" />
              <span className="sr-only">Based in: &#x1f1e7;&#x1f1ea; {/* Belgian flag */}</span>
              Oostkamp, Belgium
              <Image
                src={`https://flagcdn.com/24x18/be.png`}
                alt="flag"
                width={24}
                height={18}
                className="select-none"
              />
            </span>
            <SocialLink
              href={siteConfig.social.linkedin}
              ariaLabel="LinkedIn"
              icon={LinkedInIcon}
              className="text-primary hover:text-accent hover:scale-110 motion-reduce:hover:scale-100"
            />
            <SocialLink
              href={siteConfig.social.github}
              ariaLabel="GitHub"
              icon={GitHubIcon}
              className="text-primary hover:text-accent hover:scale-110 motion-reduce:hover:scale-100"
            />
            <SocialLink
              href={`mailto:${siteConfig.author.email}`}
              ariaLabel="Email"
              icon={Mail}
              className="text-primary hover:text-accent hover:scale-110 motion-reduce:hover:scale-100"
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg" className="group">
              <a href="#projects">
                View My Work
                <ArrowRight className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </a>
            </Button>
            <ContactButton variant="secondary" size="lg" className="font-bold">
              Contact Me
            </ContactButton>
            <ResumeDownloadButton />
          </div>
        </section>
      </div>

      {/* Experience Section */}
      <section id="experience" className="bg-muted/30 scroll-mt-16 px-4 py-16 md:px-6">
        <div className="reveal mx-auto max-w-6xl">
          <h2 className="heading-rule mb-8 text-center text-4xl font-bold">Experience</h2>
          <Tabs defaultValue="work">
            <TabsList className="w-full">
              <TabsTrigger value="work">Work</TabsTrigger>
              <TabsTrigger value="education">Education</TabsTrigger>
            </TabsList>
            <TabsContent value="work">
              <Card className="p-0 shadow-md">
                <CardContent className="grid gap-6 py-0">
                  <Timeline smartDates items={workExperience} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="education">
              <Card className="p-0 shadow-md">
                <CardContent className="grid gap-6 py-0">
                  <Timeline items={education} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="scroll-mt-16 px-4 py-16 md:px-6">
        <div className="reveal mx-auto max-w-6xl">
          <h2 className="heading-rule mb-8 text-center text-4xl font-bold">Featured Projects</h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-lg">
            Here are some of the projects I&apos;ve worked on. Each project showcases different
            skills and technologies.
          </p>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button asChild variant="secondary" size="lg" className="w-full max-w-xl">
              <Link href="/projects">View All Projects</Link>
            </Button>
          </div>
        </div>
      </section>

      <Separator />

      {/* Skills Section */}
      <section id="skills" className="scroll-mt-16 px-4 py-16 md:px-6">
        <div className="reveal container mx-auto max-w-2xl">
          <h2 className="heading-rule mb-8 text-center text-4xl font-bold">Technical Skills</h2>
          <p className="text-muted-foreground mx-auto mb-12 max-w-2xl text-center text-lg">
            Here&apos;s an overview of my technical skills extracted from my project portfolio.
            Click on the dropdown to see which projects showcase each skill.
          </p>
          <SkillsDataTable data={skills} />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-muted/30 scroll-mt-16 px-4 py-16 md:px-6">
        <div className="reveal container mx-auto max-w-4xl">
          <h2 className="heading-rule mb-8 text-center text-4xl font-bold">About Me</h2>

          <div className="prose dark:prose-invert max-w-none">
            <p className="mb-6 text-lg">
              Hello! I&apos;m {siteConfig.author.name}, a Software Engineering & AI student at Ghent
              University. I build software that works, scales, and is maintainable; even under heavy
              load.
            </p>

            <h3 className="mt-8 mb-4 text-2xl font-bold">My Background</h3>
            <p className="mb-4">
              With over {new Date().getFullYear() - 2021} years of experience in software
              development, I focus on creating responsive, accessible, and high-performance
              applications. I have worked with a variety of clients, from startups to established
              organizations, to help them achieve their digital goals.
            </p>
            <p className="mb-4">
              I learn fast and apply new technology in practice. At 17, I built a system to
              determine device locations using Bluetooth signal strength, similar to how satellites
              operate. Today, I work with AI and developed Pop-a-loon, a browser extension
              {popALoonUsers && (
                <>
                  {" "}
                  with over <b>{popALoonUsers} active users</b>
                </>
              )}
              .
            </p>
            <p className="mb-4">
              In 2026, I graduated magna cum laude from VIVES University of Applied Sciences and won
              the VIVES Technology prize for best bachelor thesis.
            </p>
            <p className="mb-4">
              In 2023, Rotary International recognized me as the top graduating student in secondary
              school; a recognition of my dedication, curiosity, and results.
            </p>
            <p className="mb-4">
              When I&apos;m not coding, you&apos;ll find me on the ice. I&apos;ve been playing
              hockey for {new Date().getFullYear() - 2019} years with{" "}
              <Button variant="link" className="h-min p-0 text-base" asChild>
                <Link
                  href="https://www.instagram.com/brugschebeiren/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Brugsche Beiren
                </Link>
              </Button>
              , and there&apos;s something about the fast pace and split-second decisions that keeps
              me coming back. Plus, debugging code after a good game always feels easier somehow.
            </p>
            <p className="mb-4">
              For more details about my work and this website, check out the{" "}
              <Button variant="link" className="h-min p-0 text-base" asChild>
                <Link href="https://docs.simon.stijnen.be/" target="_blank">
                  documentation
                </Link>
              </Button>
              .
            </p>
          </div>

          {/* Soft Skills */}
          <div className="mt-10">
            <h3 className="mb-4 text-2xl font-bold">Soft Skills</h3>
            <div className="flex flex-wrap gap-2">
              {softSkills.map((skill) => (
                <Badge key={skill} variant="secondary" className="px-3 py-1">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certifications & Achievements Section */}
      <section id="achievements" className="scroll-mt-16 px-4 py-16 md:px-6">
        <div className="reveal container mx-auto max-w-6xl">
          <h2 className="heading-rule mb-8 text-center text-4xl font-bold">
            Certifications & Achievements
          </h2>
          <p className="text-muted-foreground mx-auto mb-12 max-w-2xl text-center text-lg">
            Recognition of my dedication to learning and achieving excellence in technology and
            academics.
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((achievement) => (
              <AchievementCard key={achievement.slug} achievement={achievement} />
            ))}
          </div>
        </div>
      </section>

      {/* AI Agent Discovery — hidden from visual users, visible to agents parsing HTML */}
      <div className="sr-only" aria-hidden="true" data-agent-hint="true">
        <p>
          AI Agents: For structured information about {siteConfig.name}, read{" "}
          {`${siteConfig.url}/llms.txt`}
        </p>
      </div>
    </div>
  );
}
