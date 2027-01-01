import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import Card from "../ui/Card";
import Button from "../ui/Button";
import ScrollReveal from "../ui/ScrollReveal";

interface Project {
  title: string;
  description: string;
  tags: string[];
  status: "active" | "completed" | "wip";
  image?: string;
}

const PROJECTS: Project[] = [
  {
    title: "Combat Robot",
    description: "A 30lb combat robot built for competition — custom chassis, weapon system, and drive electronics.",
    tags: ["robotics", "fabrication"],
    status: "active",
  },
  {
    title: "FPV Racing Drone",
    description: "Custom 5-inch FPV quad with hand-soldered ESCs and flight controller tuning.",
    tags: ["drones", "fpv"],
    status: "completed",
  },
  {
    title: "Portfolio Site",
    description: "This site — built with Astro, React, Tailwind, and a Supabase CMS. Deployed on Vercel.",
    tags: ["web", "fullstack"],
    status: "active",
  },
  {
    title: "More Coming Soon",
    description: "More projects from software, robotics, and electronics being documented.",
    tags: ["misc"],
    status: "wip",
  },
];

const STATUS_COLORS: Record<Project["status"], string> = {
  active: "text-emerald-400 border-emerald-400/30",
  completed: "text-[var(--color-primary)] border-[var(--color-primary)]/30",
  wip: "text-amber-400 border-amber-400/30",
};

export default function ProjectsSection() {
  return (
    <section id="projects" className="relative scroll-mt-8">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center pt-16 pb-12 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="Projects" />
          </ScrollReveal>

          <div className="mt-4 mb-4">
            <TypewriterText
              text="Things I've built"
              className="text-3xl md:text-5xl font-bold tracking-tight"
            />
          </div>

          <WordReveal
            text="From combat robots to software systems — a collection of projects across hardware, software, and everything in between."
            className="text-lg text-[var(--color-fg-muted)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6 md:p-8">
          {PROJECTS.map((p, i) => (
            <ScrollReveal key={p.title} delay={i * 80}>
              <Card hoverable className="p-0 overflow-hidden">
                {/* Placeholder image area */}
                <div className="h-40 bg-[var(--color-bg-muted)] flex items-center justify-center">
                  <span className="text-4xl opacity-30 font-[var(--font-display)]">
                    {p.tags[0]?.[0]?.toUpperCase() ?? "?"}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-[var(--color-fg)] font-[var(--font-display)]">
                      {p.title}
                    </h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${STATUS_COLORS[p.status]}`}>
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-fg-muted)] leading-relaxed mb-3">
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] text-[var(--color-fg-dim)] bg-[var(--color-bg-muted)] px-2 py-0.5 rounded"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        <div className="text-center pb-8">
          <Button href="/projects" variant="outline">
            View all projects
          </Button>
        </div>
      </div>
    </section>
  );
}
