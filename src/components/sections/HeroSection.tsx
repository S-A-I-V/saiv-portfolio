import DotGrid from "../ui/DotGrid";
import PixelTitle from "../ui/PixelTitle";
import Button from "../ui/Button";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-[1200px] relative py-10 md:py-16">
        {/* Interactive dot grid background */}
        <div className="absolute inset-0 z-0">
          <DotGrid />
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto text-center px-6 md:px-8 relative z-10 pointer-events-none py-8 md:py-12">
          {/* Pixel art title */}
          <div className="w-full mb-8">
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
              <PixelTitle text="SAIV" />
            </div>
          </div>

          <p className="text-lg md:text-xl text-[var(--color-fg-muted)] mb-10 max-w-2xl mx-auto leading-relaxed">
            Engineer, maker, combat robotics builder. I write about software
            systems, drones, electronics, and the things I build.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 pointer-events-auto">
            <Button href="/blog" variant="primary" className="group">
              Read the Blog
              <svg
                className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </Button>
            <Button href="/projects" variant="outline">
              View Projects
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
