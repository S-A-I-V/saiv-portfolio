interface Props {
  label: string;
}

/** Pill badge above section headings — matches ASCII Motion's section labels. */
export default function SectionBadge({ label }: Props) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--color-grid-divider)] bg-[var(--color-background)]/50 backdrop-blur-sm text-sm font-medium text-[var(--color-primary)] font-[var(--font-display)]">
      {label}
    </span>
  );
}
