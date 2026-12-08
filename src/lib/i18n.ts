export type Locale = 'en' | 'fa';
export function localeFromPath(path: string): Locale {
  return path === '/fa' || path.startsWith('/fa/') ? 'fa' : 'en';
}
export function localizedPath(path: string, locale: Locale): string {
  const english = path.replace(/^\/fa(?=\/|$)/, '') || '/';
  return locale === 'fa' ? '/fa' + english : english;
}
export function localize(locale: Locale, english: string, persian: string): string {
  return locale === 'fa' ? persian : english;
}
