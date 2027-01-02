import TopographyBackground from "../ui/TopographyBackground";
import NavLogo from "../ui/NavLogo";
import SocialDock from "../ui/SocialDock";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden">
      {/* Topography covers the entire footer */}
      <TopographyBackground />

      {/* Dark scrim so text is readable over the contour lines */}
      <div className="absolute inset-0 z-[1] bg-[var(--color-background)]/70" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-6 md:px-8">
        {/* Links grid */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <NavLogo />
            <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed mt-3">
              Engineer, builder. Building combat robots, writing software, finding bugs.
            </p>
          </div>

          {/* Pages */}
          <div>
            <h4 className="font-[var(--font-display)] text-sm font-semibold mb-3 text-[var(--color-foreground)]">Pages</h4>
            <nav className="flex flex-col gap-2">
              <a href="/blog" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors">Blog</a>
              <a href="/projects" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors">Projects</a>
              <a href="/about" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors">About</a>
            </nav>
          </div>

          {/* More */}
          <div>
            <h4 className="font-[var(--font-display)] text-sm font-semibold mb-3 text-[var(--color-foreground)]">More</h4>
            <nav className="flex flex-col gap-2">
              <a href="/contact" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors">Contact</a>
              <a href="/rss.xml" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors">RSS</a>
            </nav>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-[var(--font-display)] text-sm font-semibold mb-3 text-[var(--color-foreground)]">Connect</h4>
            <SocialDock />
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-[var(--color-grid-divider)] py-8 text-center">
          <p className="text-xs text-[var(--color-muted-foreground)]/60">
            &copy; {new Date().getFullYear()} SAIV. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
