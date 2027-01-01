import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import ScrollReveal from "../ui/ScrollReveal";
import Button from "../ui/Button";

interface Project {
  title: string;
  tags: string[];
  date: string;
  views: number;
  likes: number;
}

const PROJECTS: Project[] = [
  { title: "Combat Robot Build", tags: ["#robotics", "#build-log"], date: "Coming soon", views: 0, likes: 0 },
  { title: "FPV Racing Drone", tags: ["#drones", "#fpv"], date: "Coming soon", views: 0, likes: 0 },
  { title: "Portfolio Site", tags: ["#web", "#astro"], date: "Jan 2027", views: 0, likes: 0 },
  { title: "PCB Designs", tags: ["#electronics", "#pcb"], date: "Coming soon", views: 0, likes: 0 },
  { title: "Home Automation", tags: ["#iot", "#embedded"], date: "Coming soon", views: 0, likes: 0 },
  { title: "CLI Tools", tags: ["#software", "#rust"], date: "Coming soon", views: 0, likes: 0 },
  { title: "Sensor Network", tags: ["#electronics", "#iot"], date: "Coming soon", views: 0, likes: 0 },
  { title: "RC Controller", tags: ["#embedded", "#radio"], date: "Coming soon", views: 0, likes: 0 },
];

export default function ProjectsSection() {
  return (
    <section id="projects" className="relative scroll-mt-8">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center pt-16 pb-16 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="Projects" />
          </ScrollReveal>
          <div className="mt-4 mb-4">
            <TypewriterText
              text="Things I've built"
              as="h2"
              className="text-4xl md:text-5xl font-bold tracking-tight font-display"
            />
          </div>
          <WordReveal
            text="From combat robots to software systems — a collection of projects across hardware, software, and everything in between."
            className="text-lg text-[var(--color-muted-foreground)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        {/* Gallery grid — seamless borders matching ASCII Motion's community section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECTS.map((p) => (
            <div
              key={p.title}
              className="group flex flex-col overflow-hidden transition-all hover:bg-[var(--color-muted)]/30 border-b border-r border-[var(--color-grid-divider)]"
            >
              {/* Thumbnail area */}
              <div className="relative aspect-square overflow-hidden bg-[var(--color-muted)]/30 flex items-center justify-center">
                <span className="text-5xl font-[var(--font-display)] text-[var(--color-muted-foreground)]/20 select-none">
                  {p.title.charAt(0)}
                </span>
              </div>

              {/* Card content */}
              <div className="flex flex-col flex-1 p-4">
                <span className="font-semibold text-sm line-clamp-1 group-hover:text-[var(--color-primary)] transition-colors">
                  {p.title}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)] mt-1">
                  <span>·</span>
                  <span>{p.date}</span>
                </div>

                <div className="flex flex-wrap gap-1 mt-2">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center px-2 py-0.5 text-xs rounded-full bg-[var(--color-muted)] text-[var(--color-muted-foreground)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs text-[var(--color-muted-foreground)] mt-auto pt-3">
                  <span className="flex items-center gap-1">
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {p.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                    {p.likes}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center py-8">
          <Button href="/projects" variant="outline">
            View all projects
          </Button>
        </div>
      </div>
    </section>
  );
}
