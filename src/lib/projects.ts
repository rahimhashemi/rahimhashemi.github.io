import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Locale } from './i18n';
export async function getLocalizedProjects(locale: Locale): Promise<CollectionEntry<'projects'>[]> {
  const projects = await getCollection('projects');
  if (locale === 'en') return projects;
  const translations = await getCollection('projectsFa');
  if (translations.length !== projects.length || translations.some(translation => !projects.some(project => project.id === translation.id))) throw new Error('Persian project IDs must match English IDs');
  return projects.map(project => {
    const translation = translations.find(candidate => candidate.id === project.id);
    if (!translation) throw new Error('Missing Persian translation: ' + project.id);
    const { gallery, ...localized } = translation.data;
    if (localized.flow.length !== project.data.flow.length || gallery.length !== project.data.gallery.length) throw new Error('Translation structure differs: ' + project.id);
    const localizedGallery = project.data.gallery.map(item => {
      const translated = gallery.find(candidate => candidate.file === item.file);
      if (!translated) throw new Error('Missing gallery translation: ' + project.id + '/' + item.file);
      return { ...item, ...translated };
    });
    return { ...project, data: { ...project.data, ...localized, gallery: localizedGallery } };
  });
}
export async function renderLocalizedProject(project: CollectionEntry<'projects'>, locale: Locale) {
  if (locale === 'en') return render(project);
  const translation = (await getCollection('projectsFa')).find(candidate => candidate.id === project.id);
  if (!translation) throw new Error('Missing Persian case study: ' + project.id);
  return render(translation);
}
