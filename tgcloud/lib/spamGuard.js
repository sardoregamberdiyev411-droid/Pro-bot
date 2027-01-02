const URL_RE = /(?:https?:\/\/|www\.|t\.me\/|telegram\.me\/)[^\s]+|(?:^|[^\w@.-])[a-z0-9-]+(?:\.[a-z0-9-]+)+\b/giu;
const MENTION_RE = /@[a-z0-9_]{5,}/giu;

export function inspectSpam(value = '') {
  if (typeof value !== 'string' || !value.trim()) {
    return { suspicious: false, reasons: [] };
  }

  const text = value.trim();
  const reasons = [];
  const links = [...text.matchAll(URL_RE)].length;
  const mentions = [...text.matchAll(MENTION_RE)].length;
  const repeatedCharacter = /(.)\1{24,}/su.test(text);
  const repeatedWord = /\b([\p{L}\p{N}_]{2,})(?:\s+\1){9,}\b/iu.test(text);

  if (links >= 5) reasons.push('link_flood');
  if (mentions >= 12) reasons.push('mention_flood');
  if (repeatedCharacter) reasons.push('character_flood');
  if (repeatedWord) reasons.push('repeated_text');
  if (text.length >= 4000) reasons.push('oversized_message');

  return { suspicious: reasons.length > 0, reasons };
}
