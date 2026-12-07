import type { CollectionEntry } from 'astro:content';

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
    name: 'Rahim Hashemi',
    url: siteUrl(site, '/'),
    jobTitle: 'Java Backend Engineer',
    sameAs: ['https://github.com/rahimhashemi'],
    knowsAbout: ['Java', 'Spring Boot', 'Digital banking', 'Reactive systems', 'Application security'],
  };
}

export function profileStructuredData(site: URL | undefined, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site),
      { '@type': 'WebSite', '@id': siteUrl(site, '/#website'), url: siteUrl(site, '/'), name: 'Rahim Hashemi — Engineering portfolio', inLanguage: 'en', publisher: { '@id': siteUrl(site, '/#person') } },
      { '@type': 'ProfilePage', '@id': siteUrl(site, '/#profile'), url: siteUrl(site, '/'), name: 'Rahim Hashemi | Java Backend Engineer', description, inLanguage: 'en', mainEntity: { '@id': siteUrl(site, '/#person') }, isPartOf: { '@id': siteUrl(site, '/#website') } },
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
      { '@type': 'WebPage', '@id': url + '#page', url, name: title + ' | Rahim Hashemi', description: summary, inLanguage: 'en', mainEntity: { '@id': url + '#project' }, breadcrumb: { '@id': url + '#breadcrumbs' } },
      { '@type': 'CreativeWork', '@id': url + '#project', url, name: title, description: summary, keywords: technologies, creator: { '@id': siteUrl(site, '/#person') }, ...(repository || demo ? { sameAs: [repository, demo].filter(Boolean) } : {}) },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl(site, '/') },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ],
  };
}
