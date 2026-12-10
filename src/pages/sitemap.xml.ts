import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { localizedPath } from '../lib/i18n';
import { blogPath, projectPath, siteUrl } from '../lib/site';
import { getBlogPosts } from '../lib/blog';

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const projects = await getCollection('projects');
  const posts = await getBlogPosts('en');
  const paths = ['/', '/resume/', '/blog/', ...projects.map(project => projectPath(project.id)).sort(), ...posts.map(post => blogPath(post.id))];
  const entries = paths.flatMap(path => [path, localizedPath(path, 'fa')]).map(path => '  <url><loc>' + escapeXml(siteUrl(site, path)) + '</loc></url>').join('\n');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
