import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import FeatureCard from "../ui/FeatureCard";
import ScrollReveal from "../ui/ScrollReveal";

const HIGHLIGHTS = [
  { icon: "🤖", title: "Combat Robotics", description: "Building and competing with combat robots — design, fabrication, strategy." },
  { icon: "🛸", title: "Drones & FPV", description: "Custom-built drones, FPV flying, aerial electronics and autonomous systems." },
  { icon: "💻", title: "Software Engineering", description: "Full-stack development, distributed systems, cloud infrastructure at scale." },
  { icon: "⚡", title: "Electronics & Embedded", description: "PCB design, microcontrollers, sensor systems, and hardware prototyping." },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative scroll-mt-8">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center pt-16 pb-12 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="About" />
          </ScrollReveal>

          <div className="mt-4 mb-4">
            <TypewriterText
              text="Build things, break things, write about it"
              className="text-3xl md:text-5xl font-bold tracking-tight"
            />
          </div>

          <WordReveal
            text="I'm a software engineer who also builds combat robots, drones, and electronics projects. This site is where I document all of it — the builds, the bugs, the breakthroughs."
            className="text-lg text-[var(--color-fg-muted)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6 md:p-8">
          {HIGHLIGHTS.map((h, i) => (
            <ScrollReveal key={h.title} delay={i * 80}>
              <FeatureCard icon={h.icon} title={h.title} description={h.description} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
