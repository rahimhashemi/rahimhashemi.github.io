import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { localizedPath } from '../lib/i18n';
import { projectPath, siteUrl } from '../lib/site';

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const projects = await getCollection('projects');
  const paths = ['/', '/resume/', ...projects.map(project => projectPath(project.id)).sort()];
  const entries = paths.flatMap(path => [path, localizedPath(path, 'fa')]).map(path => '  <url><loc>' + escapeXml(siteUrl(site, path)) + '</loc></url>').join('\n');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
