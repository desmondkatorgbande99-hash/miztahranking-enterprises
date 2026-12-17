/**
 * Resolve the editorial photograph for a Hair & Beauty Lounge service card
 * using word-boundary matching so substrings like "women" or "treatments"
 * never match "men".
 */
export function getLoungeServiceImage(title: string, category: string): string {
  const txt = `${title} ${category}`.toLowerCase();

  if (/\b(bridal|bride|wedding|occasion)\b/.test(txt)) {
    return '/images/hair-bridal.jpg';
  }
  if (/\b(scalp|wellness|steam|treatments?|skin|detox|spa|conditioning)\b/.test(txt)) {
    return '/images/hair-wellness.jpg';
  }
  if (/\b(women|woman|ladies|braids?|extensions?|wigs?|weaves?|silk)\b/.test(txt)) {
    return '/images/hair-women.jpg';
  }
  if (/\b(men|gentlemen|barbers?|fades?|beards?|grooming)\b/.test(txt)) {
    return '/images/hair-men.jpg';
  }

  return '/images/hair-women.jpg';
}
