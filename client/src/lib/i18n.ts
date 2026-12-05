import { en } from './translations/en';
import { fr } from './translations/fr';

export type Language = 'en' | 'fr';

export type TranslationKeys = typeof en;

const translations: Record<Language, TranslationKeys> = {
  en,
  fr,
};

let currentLanguage: Language = 'en';

export function getLanguage(): Language {
  return currentLanguage;
}

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
  try {
    localStorage.setItem('lau_biblio_language', lang);
  } catch {
    // localStorage may not be available
  }
}

export function loadSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem('lau_biblio_language');
    if (saved === 'en' || saved === 'fr') {
      return saved;
    }
  } catch {
    // localStorage may not be available
  }
  return 'en';
}

export function t(key: string): string {
  const keys = key.split('.');
  let value: any = translations[currentLanguage];
  for (const k of keys) {
    if (value === null || value === undefined || typeof value !== 'object') {
      return key;
    }
    value = value[k];
  }
  if (typeof value === 'string') {
    return value;
  }
  return key;
}
