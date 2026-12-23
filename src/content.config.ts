import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqItem = z.object({
  question: z.string(),
  answer: z.string(),
});

const articleSchema = z.object({
  title: z.string(),
  h1: z.string(),
  description: z.string(),
  answerFirst: z.string(),
  category: z.string(),
  updatedAt: z.string(),
  evidenceStatus: z.string().default('user_supplied'),
  sourceLabel: z.string().default('机场代理编辑与研究资料库'),
  faqs: z.array(faqItem).default([]),
  relatedLinks: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
        desc: z.string().optional(),
      })
    )
    .default([]),
});

const clusterManualSchema = z.object({
  slugKey: z.string(),
  sectionTitle: z.string(),
  sectionSubtitle: z.string().optional(),
  updatedAt: z.string().default('2026-12-22'),
  faqs: z.array(faqItem).default([]),
});

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
    schema: articleSchema,
  }),
  clusters: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/clusters' }),
    schema: clusterManualSchema,
  }),
  entities: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/entities' }),
    schema: clusterManualSchema,
  }),
};
