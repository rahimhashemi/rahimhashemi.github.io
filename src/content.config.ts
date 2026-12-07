import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['Public repository', 'Private product']),
    summary: z.string(),
    status: z.string(),
    technologies: z.array(z.string()),
    order: z.number(),
    repository: z.string().url().optional(),
  }),
});

export const collections = { projects };
