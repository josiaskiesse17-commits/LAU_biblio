import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
export type { Language } from '../lib/i18n';
import type { Language } from '../lib/i18n';
import { loadSavedLanguage, setLanguage, t } from '../lib/i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(loadSavedLanguage());

  useEffect(() => {
    setLanguage(language);
  }, [language]);

  const setLanguageWrapper = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: setLanguageWrapper, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return ctx;
}
