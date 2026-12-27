"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Timeline } from "@/components/timeline";
import type { ExperienceItem } from "@/lib/data/experience";
import { useHiddenUntilFound } from "@/lib/use-hidden-until-found";

interface ExperienceTabsProps {
  work: ExperienceItem[];
  education: ExperienceItem[];
}

/**
 * Work and education timelines in two tabs. Both panels are always in the HTML, so search
 * engines and "find in page" also reach the closed tab.
 */
export function ExperienceTabs({ work, education }: ExperienceTabsProps) {
  const [tab, setTab] = useState("work");

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label="Experience" className="w-full">
        <TabsTrigger value="work">Work</TabsTrigger>
        <TabsTrigger value="education">Education</TabsTrigger>
      </TabsList>
      <ExperiencePanel value="work" active={tab === "work"} onFound={() => setTab("work")}>
        <Timeline smartDates initialCount={3} itemsLabel="roles" items={work} />
      </ExperiencePanel>
      <ExperiencePanel
        value="education"
        active={tab === "education"}
        onFound={() => setTab("education")}
      >
        <Timeline items={education} />
      </ExperiencePanel>
    </Tabs>
  );
}

interface ExperiencePanelProps {
  value: string;
  active: boolean;
  onFound: () => void;
  children: React.ReactNode;
}

function ExperiencePanel({ value, active, onFound, children }: ExperiencePanelProps) {
  const ref = useHiddenUntilFound<HTMLDivElement>(!active, onFound);

  return (
    <TabsContent
      ref={ref}
      value={value}
      forceMount
      hidden={!active}
      // A panel that is hidden "until found" still has a box: keep it out of the tab order and
      // away from screen readers, and undo the gap it would add below the open panel.
      tabIndex={active ? 0 : -1}
      aria-hidden={!active || undefined}
      className="data-[state=inactive]:-mt-2"
    >
      <Card className="p-0 shadow-md">
        <CardContent className="grid grid-cols-1 gap-6 py-0">{children}</CardContent>
      </Card>
    </TabsContent>
  );
}
