import React, { createContext, useContext, useState, useCallback } from "react";

export type SupportedLanguage = string;

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  isGujarati: boolean;
  t: (text?: string | null, defaultValue?: string) => string;
}

const defaultValueObj: LanguageContextType = {
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  isGujarati: false,
  t: (text?: string | null, defaultValue?: string) => text || defaultValue || "",
};

const LanguageContext = createContext<LanguageContextType>(defaultValueObj);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>("en");

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === "en" ? "gu" : "en"));
  }, []);

  const t = useCallback((text?: string | null, defaultValue?: string) => {
    return text || defaultValue || "";
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isGujarati: language === "gu",
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}
