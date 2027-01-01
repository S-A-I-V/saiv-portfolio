import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import Card from "../ui/Card";
import Button from "../ui/Button";
import ScrollReveal from "../ui/ScrollReveal";

interface Post {
  title: string;
  description: string;
  category: string;
  date: string;
}

const PLACEHOLDER_POSTS: Post[] = [
  {
    title: "First Post — Hello World",
    description: "Kicking off this blog with what I plan to write about and why I built this site.",
    category: "meta",
    date: "Jan 2027",
  },
  {
    title: "Combat Robotics Build Log",
    description: "Documenting the full build process of my 30lb combat robot from concept to competition.",
    category: "robotics",
    date: "Coming soon",
  },
  {
    title: "FPV Drone Setup Guide",
    description: "Everything I learned building and tuning a 5-inch freestyle quad from scratch.",
    category: "drones",
    date: "Coming soon",
  },
];

export default function BlogSection() {
  return (
    <section id="blog" className="relative scroll-mt-8">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center pt-16 pb-12 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="Blog" />
          </ScrollReveal>

          <div className="mt-4 mb-4">
            <TypewriterText
              text="Words & write-ups"
              className="text-3xl md:text-5xl font-bold tracking-tight"
            />
          </div>

          <WordReveal
            text="Build logs, technical deep-dives, field reports from competitions, and thoughts on engineering."
            className="text-lg text-[var(--color-fg-muted)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 md:p-8">
          {PLACEHOLDER_POSTS.map((p, i) => (
            <ScrollReveal key={p.title} delay={i * 80}>
              <Card hoverable className="p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-2 py-0.5 rounded">
                    {p.category}
                  </span>
                  <span className="text-[10px] text-[var(--color-fg-dim)]">
                    {p.date}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--color-fg)] font-[var(--font-display)]">
                  {p.title}
                </h3>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                  {p.description}
                </p>
              </Card>
            </ScrollReveal>
          ))}
        </div>

        <div className="text-center pb-8">
          <Button href="/blog" variant="outline">
            View all posts
          </Button>
        </div>
      </div>
    </section>
  );
}
