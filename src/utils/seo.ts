export interface SEOProps {
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
}

export function getJsonLd(props: SEOProps & { url: string }) {
  const base: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": props.type === "article" ? "BlogPosting" : "WebSite",
    name: props.title,
    description: props.description,
    url: props.url,
  };

  if (props.type === "article") {
    base.headline = props.title;
    if (props.publishedTime) base.datePublished = props.publishedTime;
    if (props.tags) base.keywords = props.tags.join(", ");
  }

  return JSON.stringify(base);
}
