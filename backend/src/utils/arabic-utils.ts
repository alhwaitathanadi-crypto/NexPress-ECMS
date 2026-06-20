/**
 * Utilities for Arabic text normalization and linguistic processing.
 * Focuses on SEO-friendly matching by handling variants of Alef, Hamza, etc.
 */

export const normalizeArabic = (text: string): string => {
  if (!text) return '';

  return (
    text
      // Remove Tashkeel (diacritics)
      .replace(/[\u064B-\u0652]/g, '')
      // Replace variants of Alif with bare Alif
      .replace(/[\u0622\u0623\u0625]/g, '\u0627')
      // Replace TeMarbuta with He
      .replace(/\u0629/g, '\u0647')
      // Replace variants of Ya with bare Ya (Alif Maqsura)
      .replace(/\u0649/g, '\u064A')
      // Handle Hamza variants (simplified for matching)
      .replace(/[\u0624\u0626]/g, '\u0621')
      .trim()
  );
};

/**
 * Checks if a keyword exists in a text using localized Arabic matching.
 */
export const containsArabicKeyword = (
  text: string,
  keyword: string,
): boolean => {
  const normText = normalizeArabic(text);
  const normKeyword = normalizeArabic(keyword);

  if (!normKeyword) return false;

  return normText.includes(normKeyword);
};

/**
 * Calculates keyword density using normalized Arabic matching.
 */
export const calculateArabicKeywordDensity = (
  text: string,
  keyword: string,
): number => {
  const normText = normalizeArabic(text);
  const normKeyword = normalizeArabic(keyword);

  if (!normKeyword || !normText) return 0;

  // Split into words for density calculation
  const words = normText.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  // Use regex on normalized text to find all occurrences
  const escapedKeyword = normKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedKeyword, 'gi');
  const matches = normText.match(regex) || [];

  return (matches.length / words.length) * 100;
};
