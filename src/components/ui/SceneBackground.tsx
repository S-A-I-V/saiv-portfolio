import { lazy, Suspense, Component, type ReactNode, type ErrorInfo } from "react";

/**
 * Available scene IDs for the switchable hero background.
 */
export const SCENES = {
  fluid: { label: "Fluid Field (default)", lib: "built-in" },
  sharks: { label: "Shark Tank", lib: "ascii-things" },
  lagoon: { label: "Night Reef Lagoon", lib: "ascii-things" },
} as const;

export type SceneId = keyof typeof SCENES;

// Error boundary so a broken scene doesn't nuke the whole hero
class SceneErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  componentDidCatch(err: Error, info: ErrorInfo) {
    console.warn("[SceneBackground] scene crashed, falling back:", err.message, info);
  }
  render() {
    return this.state.error ? (this.props.fallback ?? null) : this.props.children;
  }
}

// Stable lazy components at module level
const LazySharks = lazy(() => import("ascii-things/react").then(m => ({ default: m.AsciiSharks })));
const LazyLagoon = lazy(() => import("ascii-things/react").then(m => ({ default: m.AsciiLagoonNight })));

const SCENE_COMPONENTS: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
  sharks: LazySharks,
  lagoon: LazyLagoon,
};

interface Props {
  sceneId: SceneId;
}

export default function SceneBackground({ sceneId }: Props) {
  if (sceneId === "fluid" || sceneId === "sinewave") return null;

  const SceneComp = SCENE_COMPONENTS[sceneId];
  if (!SceneComp) return null;

  return (
    <SceneErrorBoundary>
      <Suspense fallback={null}>
        <SceneComp
          width="100%"
          height="100%"
          palette="abyss"
          style={{ position: "absolute", inset: 0 }}
        />
      </Suspense>
    </SceneErrorBoundary>
  );
}
