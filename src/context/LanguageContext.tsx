import React, { createContext, useContext, useState, useEffect } from 'react';
import { SUPPORTED_LANGUAGES, TRANSLATIONS, TranslationStrings, getTranslation } from '../data/translations';
import { LanguageOption } from '../types';

interface LanguageContextType {
  currentLang: string;
  setLang: (code: string) => void;
  t: TranslationStrings;
  languages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLang, setCurrentLangState] = useState<string>(() => {
    return localStorage.getItem('hm_language') || 'en';
  });

  const setLang = (code: string) => {
    setCurrentLangState(code);
    localStorage.setItem('hm_language', code);
  };

  const t = getTranslation(currentLang);

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        setLang,
        t,
        languages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
