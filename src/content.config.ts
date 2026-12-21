import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      eyebrow: z.string(), // e.g. "Gusto", "Freelance", "Side project"
      years: z.string(), // "2019–2022" or "2026" (en dash, no spaces)
      summary: z.string(), // used on the card and under the page title
      order: z.number(), // sort order for the Work page and the pager
      card: z.object({ src: image(), alt: z.string() }),
      hero: z
        .object({
          src: image(),
          alt: z.string(),
          caption: z.string().optional(),
        })
        .optional(),
      facts: z.array(z.object({ label: z.string(), value: z.string() })),
      url: z.url().optional(), // live site, if any
      titleSuffix: z.string().optional(), // e.g. "Gusto’s design system case study" (used in page titles)
      description: z.string().optional(), // first-person meta description, ~150 chars
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
