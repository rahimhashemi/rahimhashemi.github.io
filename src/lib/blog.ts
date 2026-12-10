import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Locale } from './i18n';
import blogSlugs from '../content/blog-slugs.json';

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  publishedOn: string;
  tags: string[];
  entry: CollectionEntry<'blog'> | CollectionEntry<'blogFa'>;
}

export async function getBlogPosts(locale: Locale): Promise<BlogPost[]> {
  const [english, persian] = await Promise.all([getCollection('blog'), getCollection('blogFa')]);
  const expected = [...blogSlugs].sort();
  if (new Set(expected).size !== expected.length || expected.some(slug => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
    throw new Error('Invalid blog route registry');
  }
  for (const entries of [english, persian]) {
    const actual = entries.map(entry => entry.id).sort();
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Blog IDs must match the route registry in both languages');
  }
  return english.map(post => {
    const entry = locale === 'fa' ? persian.find(translation => translation.id === post.id)! : post;
    return {
      id: post.id,
      title: entry.data.title,
      summary: entry.data.summary,
      publishedOn: post.data.publishedOn,
      tags: post.data.tags,
      entry,
    };
  }).sort((left, right) => right.publishedOn.localeCompare(left.publishedOn) || left.id.localeCompare(right.id));
}
