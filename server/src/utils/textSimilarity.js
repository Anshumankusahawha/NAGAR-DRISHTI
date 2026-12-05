const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'is',
  'are',
  'was',
  'near',
  'in',
  'on',
  'at',
  'to',
  'of',
  'for',
  'with',
  'from',
  'by',
  'this',
  'that',
  'there',
  'here',
  'has',
  'have',
  'been',
  'issue',
  'problem',
  'hai',
  'ke',
  'ki',
  'ka',
  'mein',
  'par',
  'pass',
]);

export function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

export function jaccardSimilarity(textA = '', textB = '') {
  const tokensA = new Set(tokenize(textA));
  const tokensB = new Set(tokenize(textB));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection += 1;
  }
  const union = new Set([...tokensA, ...tokensB]).size;
  return union === 0 ? 0 : intersection / union;
}
