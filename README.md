# saiv-portfolio

Personal portfolio and blog built with [Astro](https://astro.build), Tailwind CSS, and a terminal-inspired ASCII theme.

## Stack

- **Framework**: Astro 5 (static-first, islands architecture)
- **Styling**: Tailwind CSS 4
- **Content**: MDX (Astro Content Collections)
- **Analytics**: Umami (self-hosted)
- **Comments**: Giscus (GitHub Discussions)
- **Hosting**: Vercel
- **SEO**: Sitemap, RSS, JSON-LD, Open Graph

## Dev

```bash
pnpm install
pnpm dev        # localhost:4321
pnpm build      # production build
pnpm preview    # preview production build
```

## Content

Blog posts go in `src/content/posts/` as `.mdx` files.
Projects go in `src/content/projects/` as `.mdx` files.

Each file has a frontmatter schema — see `src/content.config.ts` for the shape.
