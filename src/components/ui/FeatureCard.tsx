import Card from "./Card";

interface Props {
  icon: string;
  title: string;
  description: string;
}

/** Card with emoji icon, title, and one-line description — used in grid layouts. */
export default function FeatureCard({ icon, title, description }: Props) {
  return (
    <Card hoverable className="p-6">
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-base font-semibold text-[var(--color-fg)] mb-2 font-[var(--font-display)]">
        {title}
      </h3>
      <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
        {description}
      </p>
    </Card>
  );
}
