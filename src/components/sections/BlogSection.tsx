import SectionBadge from "../ui/SectionBadge";
import TypewriterText from "../ui/TypewriterText";
import WordReveal from "../ui/WordReveal";
import ScrollReveal from "../ui/ScrollReveal";

/**
 * Open-source section structure from ASCII Motion:
 * - 4 feature highlight cards in a seamless grid (top)
 * - 4 link cards in a seamless grid (bottom)
 * Both use border-b border-r (no rounded corners).
 */

const HIGHLIGHTS = [
  {
    title: "Build Logs",
    description: "Step-by-step documentation of hardware builds, from concept to competition.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
      </svg>
    ),
  },
  {
    title: "Technical Deep-Dives",
    description: "Architecture decisions, debugging war stories, and lessons learned building software at scale.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
      </svg>
    ),
  },
  {
    title: "Competition Reports",
    description: "Match recaps, strategy breakdowns, and lessons from combat robotics events.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0016.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.003 6.003 0 01-5.54 0" />
      </svg>
    ),
  },
  {
    title: "Tutorials & Guides",
    description: "How-to guides for FPV builds, PCB design, embedded programming, and web development.",
    icon: (
      <svg className="h-5 w-5 text-[var(--color-primary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
  },
];

const LINKS = [
  { title: "Blog", description: "Read all posts and build logs", href: "/blog", icon: "📝" },
  { title: "GitHub", description: "Source code and open source projects", href: "https://github.com/S-A-I-V", external: true, icon: "🔗" },
  { title: "Contact", description: "Get in touch about projects or collaboration", href: "/contact", icon: "✉️" },
  { title: "RSS Feed", description: "Subscribe to new posts", href: "/rss.xml", icon: "📡" },
];

export default function BlogSection() {
  return (
    <section id="blog" className="relative scroll-mt-8">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <div className="h-px bg-[var(--color-grid-divider)]" />
      </div>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center pt-16 pb-16 px-6 md:px-8">
          <ScrollReveal>
            <SectionBadge label="Blog & Connect" />
          </ScrollReveal>
          <div className="mt-4 mb-4">
            <TypewriterText
              text="Words & write-ups"
              className="text-4xl md:text-5xl font-bold tracking-tight font-display"
            />
          </div>
          <WordReveal
            text="Build logs, technical deep-dives, field reports from competitions, and thoughts on engineering."
            className="text-lg text-[var(--color-muted-foreground)] max-w-2xl mx-auto"
          />
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        {/* Feature highlight cards — seamless grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <ScrollReveal key={h.title} delay={i * 60}>
              <div className="flex flex-col p-6 transition-all border-b border-r border-[var(--color-grid-divider)] lg:border-b-0">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
                  {h.icon}
                </div>
                <h3 className="font-semibold text-base mb-2">{h.title}</h3>
                <p className="text-sm text-[var(--color-muted-foreground)]">{h.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="border-t border-[var(--color-grid-divider)]" />

        {/* Link cards — seamless grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {LINKS.map((l, i) => (
            <ScrollReveal key={l.title} delay={i * 60}>
              <a
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex flex-col p-6 transition-all border-b border-r border-[var(--color-grid-divider)] group hover:bg-[var(--color-muted)]/30 lg:border-b-0"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                    <span className="text-sm">{l.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm group-hover:text-[var(--color-primary)] transition-colors">
                      {l.title}
                    </h4>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
                      {l.description}
                    </p>
                  </div>
                  <svg
                    className="w-4 h-4 text-[var(--color-muted-foreground)] group-hover:text-[var(--color-primary)] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5"
                    fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
                  </svg>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
