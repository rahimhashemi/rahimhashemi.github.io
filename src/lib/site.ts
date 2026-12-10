import type { CollectionEntry } from 'astro:content';
import { getProfile } from '../content/profile-fa';
import { localizedPath, localize } from './i18n';
import type { Locale } from './i18n';

export function siteUrl(site: URL | undefined, pathname: string): string {
  if (!site) throw new Error('Configure the canonical site URL in astro.config.mjs');
  return new URL(pathname, site).href;
}

export function projectPath(projectId: string): string {
  return '/projects/' + encodeURIComponent(projectId) + '/';
}

function person(site: URL | undefined, locale: Locale) {
  const professionalProfile = getProfile(locale);
  return {
    '@type': 'Person',
    '@id': siteUrl(site, '/#person'),
    name: professionalProfile.name,
    alternateName: getProfile(locale === 'fa' ? 'en' : 'fa').name,
    url: siteUrl(site, '/'),
    jobTitle: professionalProfile.role,
    sameAs: [professionalProfile.github, ...(professionalProfile.linkedin ? [professionalProfile.linkedin] : [])],
    knowsAbout: professionalProfile.knowsAbout,
  };
}

export function profileStructuredData(site: URL | undefined, description: string, locale: Locale = 'en') {
  const professionalProfile = getProfile(locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site, locale),
      { '@type': 'WebSite', '@id': siteUrl(site, '/#website'), url: siteUrl(site, '/'), name: getProfile('en').name + ' — Engineering portfolio', inLanguage: ['en', 'fa'], publisher: { '@id': siteUrl(site, '/#person') } },
      { '@type': 'ProfilePage', '@id': siteUrl(site, localizedPath('/', locale)) + '#profile', url: siteUrl(site, localizedPath('/', locale)), name: professionalProfile.name + ' | ' + professionalProfile.role, description, inLanguage: locale, mainEntity: { '@id': siteUrl(site, '/#person') }, isPartOf: { '@id': siteUrl(site, '/#website') } },
    ],
  };
}

export function projectStructuredData(site: URL | undefined, project: CollectionEntry<'projects'>, locale: Locale = 'en') {
  const professionalProfile = getProfile(locale);
  const url = siteUrl(site, localizedPath(projectPath(project.id), locale));
  const { title, summary, technologies, repository, demo } = project.data;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site, locale),
      { '@type': 'WebPage', '@id': url + '#page', url, name: title + ' | ' + professionalProfile.name, description: summary, inLanguage: locale, mainEntity: { '@id': url + '#project' }, breadcrumb: { '@id': url + '#breadcrumbs' } },
      { '@type': 'CreativeWork', '@id': url + '#project', url, name: title, description: summary, keywords: technologies, creator: { '@id': siteUrl(site, '/#person') }, ...(repository || demo ? { sameAs: [repository, demo].filter(Boolean) } : {}) },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: [
        { '@type': 'ListItem', position: 1, name: localize(locale, 'Home', 'خانه'), item: siteUrl(site, localizedPath('/', locale)) },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ],
  };
}

export function resumeStructuredData(site: URL | undefined, description: string, locale: Locale = 'en') {
  const professionalProfile = getProfile(locale);
  const url = siteUrl(site, localizedPath('/resume/', locale));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site, locale),
      { '@type': 'WebPage', '@id': url + '#page', url, name: professionalProfile.name + ' | ' + localize(locale, 'Technical resume', 'رزومه فنی'), description, inLanguage: locale, mainEntity: { '@id': siteUrl(site, '/#person') } },
    ],
  };
}


export function blogPath(postId: string): string {
  return '/blog/' + encodeURIComponent(postId) + '/';
}

export function blogStructuredData(
  site: URL | undefined,
  title: string,
  description: string,
  locale: Locale,
  post?: { id: string; publishedOn: string; tags: string[] },
) {
  const url = siteUrl(site, localizedPath(post ? blogPath(post.id) : '/blog/', locale));
  const blogUrl = siteUrl(site, localizedPath('/blog/', locale));
  const entityId = url + (post ? '#article' : '#blog');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site, locale),
      { '@type': 'WebPage', '@id': url + '#page', url, name: title, description, inLanguage: locale, mainEntity: { '@id': entityId } },
      post
        ? { '@type': 'BlogPosting', '@id': entityId, url, headline: title, description, datePublished: post.publishedOn, inLanguage: locale, keywords: post.tags, author: { '@id': siteUrl(site, '/#person') }, mainEntityOfPage: { '@id': url + '#page' }, isPartOf: { '@id': blogUrl + '#blog' } }
        : { '@type': 'Blog', '@id': entityId, url, name: title, description, inLanguage: locale, publisher: { '@id': siteUrl(site, '/#person') } },
    ],
  };
}
