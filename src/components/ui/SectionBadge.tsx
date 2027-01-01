interface Props {
  label: string;
}

/** Small pill badge above section headings — e.g. "Projects", "Blog". */
export default function SectionBadge({ label }: Props) {
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full border border-[var(--color-grid-divider)] bg-[var(--color-bg)]/50 backdrop-blur-sm text-sm font-medium text-[var(--color-primary)] font-[var(--font-display)]">
      {label}
    </span>
  );
}
