import { useState } from "react";
import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import ScrollReveal from "../ui/ScrollReveal";

interface Feature {
  title: string;
  description: string;
  image?: string;
  icon: JSX.Element;
}

const FEATURES: Feature[] = [
  {
    title: "Combat Robotics",
    description:
      "I design and build combat robots for competition. CAD, fabrication, weapon systems, drive electronics, arena strategy. Build logs and competition recaps.",
    image: "/images/combat-robots.png",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    ),
  },
  {
    title: "Software Engineering",
    description:
      "Full-stack development, distributed systems, cloud infrastructure. Architecture decisions, debugging war stories, and how reliable software gets built.",
    image: "/images/knowledge-graph.png",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
      </svg>
    ),
  },
  {
    title: "Drones & FPV",
    description:
      "Custom-built drones, FPV freestyle, aerial electronics, autonomous systems. Build guides, tuning tips, field footage.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.126A59.768 59.768 0 0 1 21.485 12 59.77 59.77 0 0 1 3.27 20.876L5.999 12Zm0 0h7.5" />
      </svg>
    ),
  },
  {
    title: "Electronics & Embedded",
    description:
      "PCB design, microcontrollers, sensor systems, hardware prototyping. Breadboard to production.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
      </svg>
    ),
  },
];

export default function AboutSection() {
  const [active, setActive] = useState(0);
  const feat = FEATURES[active];

  return (
    <section id="about" className="relative scroll-mt-8">
      {/* Top divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        {/* Section header */}
        <div className="text-center pt-8 pb-8 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="About" />
          </ScrollReveal>
          <div className="mt-4 mb-4">
            <TypewriterText
              text="Build things, break things, write about it"
              className="text-3xl md:text-4xl font-bold tracking-tight font-display"
            />
          </div>
          <WordReveal
            text="I'm a software engineer who also builds combat robots, drones, and electronics projects. This site is where I document all of it."
            className="text-lg text-[var(--color-muted-foreground)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        {/* 70/30 tabbed layout — matches ASCII Motion screenshot */}
        <div className="hidden lg:grid lg:grid-cols-[70fr_30fr]" style={{ minHeight: "500px" }}>
          {/* Left: showcase image + title/desc below */}
          <div className="flex flex-col">
            {/* Image area with gold glow border — fixed height */}
            <div className="relative h-[440px] bg-[var(--color-muted)]/20 overflow-hidden border border-[var(--color-primary)]/20" style={{ boxShadow: "0 0 40px rgba(245,158,11,0.08), inset 0 0 40px rgba(245,158,11,0.03)" }}>
              {feat.image ? (
                <img src={feat.image} alt={feat.title} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                    {feat.icon}
                  </div>
                </div>
              )}
            </div>
            {/* Title + description + nav arrows on same row */}
            <div className="px-0 py-6 flex items-start justify-between gap-4 h-[180px]">
              <div className="flex-1">
                <h3 className="text-xl font-semibold font-display mb-3">{feat.title}</h3>
                <p className="text-[var(--color-muted-foreground)] leading-relaxed max-w-2xl">
                  {feat.description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-1 mr-4">
                <button
                  onClick={() => setActive(Math.max(0, active - 1))}
                  disabled={active === 0}
                  className={`rounded-full w-10 h-10 flex items-center justify-center transition-all ${active === 0 ? "text-[var(--color-muted-foreground)]/40 cursor-not-allowed" : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-muted)] cursor-pointer"}`}
                  aria-label="Previous"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={() => setActive(Math.min(FEATURES.length - 1, active + 1))}
                  disabled={active === FEATURES.length - 1}
                  className={`rounded-full w-10 h-10 flex items-center justify-center transition-all ${active === FEATURES.length - 1 ? "text-[var(--color-muted-foreground)]/40 cursor-not-allowed" : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-muted)] cursor-pointer"}`}
                  aria-label="Next"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Right: tab buttons + nav arrows at bottom */}
          <div className="flex flex-col border-l border-[var(--color-grid-divider)]">
            {/* Tab buttons */}
            {FEATURES.map((f, i) => (
              <button
                key={f.title}
                onClick={() => setActive(i)}
                className={`w-full text-left px-6 py-4 transition-colors border-b border-[var(--color-grid-divider)] font-display text-sm ${
                  i === active
                    ? "bg-[var(--color-muted)] text-[var(--color-foreground)] font-medium"
                    : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]/50 hover:text-[var(--color-foreground)]"
                }`}
              >
                {f.title}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile: simple stack */}
        <div className="lg:hidden p-6 space-y-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col p-6 border-b border-[var(--color-grid-divider)]"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-base mb-2">{f.title}</h3>
              <p className="text-sm text-[var(--color-muted-foreground)]">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
