import Card from "./Card";

interface Props {
  href: string;
  title: string;
  description: string;
  external?: boolean;
}

/** Clickable card that navigates — arrow icon appears on hover. */
export default function LinkCard({ href, title, description, external = false }: Props) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="block group"
    >
      <Card hoverable className="p-5 flex items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-[var(--color-fg)] font-[var(--font-display)]">
            {title}
          </h4>
          <p className="text-xs text-[var(--color-fg-muted)] mt-1">{description}</p>
        </div>
        <svg
          className="w-4 h-4 text-[var(--color-fg-muted)] group-hover:text-[var(--color-primary)] group-hover:translate-x-0.5 transition-all shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </Card>
    </a>
  );
}
