// Accept only a clean personal LinkedIn profile URL approved for public display.
// URL syntax validation does not establish ownership or reachability.
export function validateLinkedInProfileUrl(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const match = /^https:\/\/(?:www\.)?linkedin\.com\/in\/([A-Za-z0-9][A-Za-z0-9-]*)\/?$/.exec(value);
  if (!match || match[0] !== value) {
    throw new Error('LinkedIn must be an approved HTTPS personal profile URL without tracking parameters');
  }
  return 'https://www.linkedin.com/in/' + match[1] + '/';
}
