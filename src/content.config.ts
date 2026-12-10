import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Public links must use HTTPS and must not embed credentials.
const publicHttpsUrl = z.url().refine(value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}, { message: 'Use a public HTTPS URL without embedded credentials' });

const galleryItem = z.object({
  file: z.string().regex(/^[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp|svg)$/),
  kind: z.enum(['screenshot', 'report']),
  title: z.string().trim().min(1),
  alt: z.string().trim().min(1),
  caption: z.string().trim().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  source: publicHttpsUrl.optional(),
}).refine(item => item.kind !== 'report' || Boolean(item.source), {
  message: 'Report images require a public source URL',
  path: ['source'],
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['Public repository', 'Private product']),
    summary: z.string(),
    status: z.string(),
    technologies: z.array(z.string()),
    order: z.number(),
    repository: publicHttpsUrl.optional(),
    demo: publicHttpsUrl.optional(),
    focus: z.string(),
    domain: z.enum(['market-data', 'security', 'discovery', 'modeling']),
    flow: z.array(z.string()).min(2),
    highlight: z.string(),
    gallery: z.array(galleryItem).max(8).default([]),
  }),
});

const projectsFa = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects-fa' }),
  schema: z.object({
    summary: z.string().trim().min(1),
    status: z.string().trim().min(1),
    focus: z.string().trim().min(1),
    flow: z.array(z.string().trim().min(1)).min(2),
    highlight: z.string().trim().min(1),
    gallery: z.array(z.object({
      file: z.string(),
      title: z.string().trim().min(1),
      alt: z.string().trim().min(1),
      caption: z.string().trim().min(1),
    })).default([]),
  }),
});
const blogText = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
});
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: blogText.extend({
    publishedOn: z.iso.date(),
    tags: z.array(z.string().trim().min(1)).min(1).max(5),
  }),
});
const blogFa = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog-fa' }),
  schema: blogText,
});
export const collections = { projects, projectsFa, blog, blogFa };
