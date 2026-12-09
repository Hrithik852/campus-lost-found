const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'is', 'was', 'it', 'my', 'i', 'lost',
  'found', 'near', 'around', 'inside', 'outside', 'very', 'some', 'has',
]);

export function tokenizeText(...parts) {
  const combined = parts
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');

  const tokens = combined
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

  return [...new Set(tokens)];
}