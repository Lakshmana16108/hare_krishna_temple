import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import en from '../translations/en';
import ta from '../translations/ta';
import { publicApi } from '../services/api';

const LanguageContext = createContext(null);

const dictionaries = { en, ta };

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('hkt_lang');
    return saved === 'ta' ? 'ta' : 'en';
  });

  const [overrides, setOverrides] = useState({ en: {}, ta: {} });

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('hkt_lang', lang);
  }, [lang]);

  const loadTranslationOverrides = useCallback(async () => {
    try {
      const data = await publicApi.getTranslations();
      if (data?.translations) {
        setOverrides(data.translations);
      }
    } catch {
      // Silently rely on built-in dictionary when backend is unreachable
    }
  }, []);

  useEffect(() => {
    loadTranslationOverrides();
  }, [loadTranslationOverrides]);

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang === 'ta' ? 'ta' : 'en');
  }, []);

  const t = useCallback(
    (key) => {
      if (overrides?.[lang]?.[key]) {
        return overrides[lang][key];
      }
      const value = getNestedValue(dictionaries[lang], key);
      if (value !== undefined) return value;
      return getNestedValue(dictionaries.en, key) ?? key;
    },
    [lang, overrides]
  );

  const pick = useCallback(
    (record, fieldPrefix) => {
      if (!record) return '';
      return record[`${fieldPrefix}_${lang}`] || record[`${fieldPrefix}_en`] || '';
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, pick, setOverrides, refreshTranslations: loadTranslationOverrides }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
