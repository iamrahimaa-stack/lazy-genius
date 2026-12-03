export function extractHostname(url: string): string {
  const parsed = new URL(url);
  return parsed.hostname;
}

export function getGoogleFaviconUrl(url: string): string {
  const hostname = extractHostname(url);
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;
}

export function getEmojiCount(emoji: string): number {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(emoji)).length;
  }
  return Array.from(emoji).length;
}

export function getEmojiVariant(emoji: string): 'single' | 'pair' | 'sequence' {
  const count = getEmojiCount(emoji);
  if (count <= 1) return 'single';
  if (count === 2) return 'pair';
  return 'sequence';
}

export function getInitialLetter(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}
