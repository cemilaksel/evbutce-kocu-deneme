// core/turkish.ts — SAF TypeScript, React importu yok

const BACK_VOWELS = new Set(['a', 'ı', 'o', 'u']);
const FRONT_VOWELS = new Set(['e', 'i', 'ö', 'ü']);

export function withDativeSuffix(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return trimmed;
  }
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  let lastVowel: string | null = null;
  for (let i = lower.length - 1; i >= 0; i--) {
    const ch = lower[i];
    if (BACK_VOWELS.has(ch) || FRONT_VOWELS.has(ch)) {
      lastVowel = ch;
      break;
    }
  }

  const lastChar = lower[lower.length - 1];
  const endsWithVowel = BACK_VOWELS.has(lastChar) || FRONT_VOWELS.has(lastChar);
  const vowelSuffix = lastVowel && BACK_VOWELS.has(lastVowel) ? 'a' : 'e';
  const suffix = endsWithVowel ? `y${vowelSuffix}` : vowelSuffix;

  return `${trimmed}'${suffix}`;
}
