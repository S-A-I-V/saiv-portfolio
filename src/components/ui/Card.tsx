import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

/** Bordered card with optional hover lift. */
export default function Card({ children, className = "", hoverable = false }: Props) {
  return (
    <div
      className={`
        rounded-lg border border-[var(--color-grid-divider)] bg-[var(--color-bg-card)]
        ${hoverable ? "transition-all duration-200 hover:border-[var(--color-border-hover)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--color-primary)]/5" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
