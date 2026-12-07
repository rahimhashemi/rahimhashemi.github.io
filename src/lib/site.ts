import type { CollectionEntry } from 'astro:content';
import { professionalProfile } from '../content/profile';

export function siteUrl(site: URL | undefined, pathname: string): string {
  if (!site) throw new Error('Configure the canonical site URL in astro.config.mjs');
  return new URL(pathname, site).href;
}

export function projectPath(projectId: string): string {
  return '/projects/' + encodeURIComponent(projectId) + '/';
}

function person(site: URL | undefined) {
  return {
    '@type': 'Person',
    '@id': siteUrl(site, '/#person'),
    name: professionalProfile.name,
    url: siteUrl(site, '/'),
    jobTitle: professionalProfile.role,
    sameAs: [professionalProfile.github],
    knowsAbout: professionalProfile.knowsAbout,
  };
}

export function profileStructuredData(site: URL | undefined, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site),
      { '@type': 'WebSite', '@id': siteUrl(site, '/#website'), url: siteUrl(site, '/'), name: professionalProfile.name + ' — Engineering portfolio', inLanguage: 'en', publisher: { '@id': siteUrl(site, '/#person') } },
      { '@type': 'ProfilePage', '@id': siteUrl(site, '/#profile'), url: siteUrl(site, '/'), name: professionalProfile.name + ' | ' + professionalProfile.role, description, inLanguage: 'en', mainEntity: { '@id': siteUrl(site, '/#person') }, isPartOf: { '@id': siteUrl(site, '/#website') } },
    ],
  };
}

export function projectStructuredData(site: URL | undefined, project: CollectionEntry<'projects'>) {
  const url = siteUrl(site, projectPath(project.id));
  const { title, summary, technologies, repository, demo } = project.data;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site),
      { '@type': 'WebPage', '@id': url + '#page', url, name: title + ' | ' + professionalProfile.name, description: summary, inLanguage: 'en', mainEntity: { '@id': url + '#project' }, breadcrumb: { '@id': url + '#breadcrumbs' } },
      { '@type': 'CreativeWork', '@id': url + '#project', url, name: title, description: summary, keywords: technologies, creator: { '@id': siteUrl(site, '/#person') }, ...(repository || demo ? { sameAs: [repository, demo].filter(Boolean) } : {}) },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl(site, '/') },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ],
  };
}

export function resumeStructuredData(site: URL | undefined, description: string) {
  const url = siteUrl(site, '/resume/');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site),
      { '@type': 'WebPage', '@id': url + '#page', url, name: professionalProfile.name + ' | Technical resume', description, inLanguage: 'en', mainEntity: { '@id': siteUrl(site, '/#person') } },
    ],
  };
}
