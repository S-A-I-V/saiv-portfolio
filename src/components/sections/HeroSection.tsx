import { useState, useCallback, Component, type ReactNode, type ErrorInfo } from "react";
import AsciiDots from "../ui/AsciiDots";
import AsciiGrid from "../ui/AsciiGrid";
import SceneBackground from "../ui/SceneBackground";
import type { SceneId } from "../ui/SceneBackground";
import PixelTitle from "../ui/PixelTitle";
import Button from "../ui/Button";
import DevToolbar, { getDevScene } from "../ui/DevToolbar";

// Error boundary for the background only — hero text always renders
class BgErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch(err: Error, info: ErrorInfo) {
    console.warn("[HeroSection] background crashed:", err.message, info);
  }
  render() { return this.state.error ? null : this.props.children; }
}

interface Props {
  sceneId?: string;
  devMode?: boolean;
}

export default function HeroSection({ sceneId = "fluid", devMode = false }: Props) {
  const [activeScene, setActiveScene] = useState<SceneId>(() => {
    if (!devMode) return sceneId as SceneId;
    try { return getDevScene(); } catch { return "fluid"; }
  });

  const onSceneChange = useCallback((id: SceneId) => setActiveScene(id), []);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-[1200px] relative py-10 md:py-16">
          {/* Background — wrapped in error boundary so crashes don't kill the hero */}
          <BgErrorBoundary>
            {/* Layer 1: Dense ASCII grid (always animating, like CTA section) */}
            <div className="absolute inset-0 z-0">
              <AsciiGrid />
            </div>
            {/* Layer 2: Interactive hover/brush/trail on top */}
            <div className="absolute inset-0 z-[1]">
              {activeScene === "fluid" && <AsciiDots backgroundColor="transparent" />}
              {activeScene !== "fluid" && (
                <SceneBackground sceneId={activeScene} />
              )}
            </div>
          </BgErrorBoundary>

          {/* ASCII art in bottom-right corner */}

          {/* Hero content — always renders regardless of background state */}
          <div className="max-w-4xl mx-auto text-center px-6 md:px-8 relative z-10 pointer-events-none py-8 md:py-12">
            <div className="w-full mb-8">
              <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
                <PixelTitle text="SAIV" />
              </div>
            </div>

            <p className="text-lg md:text-xl text-[var(--color-muted-foreground)] mb-10 max-w-2xl mx-auto leading-relaxed">
              Engineer, maker, combat robotics builder. I write about software
              systems, drones, electronics, and the things I build.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 pointer-events-auto">
              <Button href="/blog" variant="primary" className="group">
                Read the Blog
                <svg className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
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

      {devMode && <DevToolbar onSceneChange={onSceneChange} />}
    </>
  );
}
