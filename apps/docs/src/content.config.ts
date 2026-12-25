import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

export const GROUPS = [
  "Inputs",
  "Display",
  "Charts",
  "Finance",
  "Feedback",
  "Overlays",
  "Navigation",
  "Layout",
] as const;

/** One page per component: src/content/components/<name>.mdx. */
const components = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "src/content/components" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(GROUPS),
    /** React components, for the import line and the tables. */
    react: z.array(z.string()),
    /** What to import in Angular, such as NEXA_TABS. */
    angular: z.array(z.string()),
    /** React components for the tables. Default: `react`. */
    reactApi: z.array(z.string()).optional(),
    /** Angular classes for the tables. Default: `angular`. */
    angularApi: z.array(z.string()).optional(),
    /** Other types that deserve a table, such as DataTableColumn. */
    types: z.array(z.string()).default([]),
    /** Words people may search for that aren't on the page. */
    keywords: z.array(z.string()).default([]),
    /** Give the examples the full width. */
    wide: z.boolean().default(false),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "src/content/guides" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
    keywords: z.array(z.string()).default([]),
  }),
});

export const collections = { components, guides };
