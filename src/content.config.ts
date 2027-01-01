import { defineCollection, z } from "astro:content";

const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    category: z
      .enum(["robotics", "drones", "electronics", "software", "personal"])
      .default("personal"),
  }),
});

const projects = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    status: z.enum(["active", "completed", "archived"]).default("active"),
    url: z.string().optional(),
    repo: z.string().optional(),
    order: z.number().default(0),
  }),
});

export const collections = { posts, projects };
