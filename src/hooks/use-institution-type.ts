import { useState, useEffect, createContext, useContext } from "react";
import { useTranslation } from "react-i18next";
import type { TerminologyConfig, TermMap } from "@/lib/terminology";
import { parseTerminology, getDefaultTerms } from "@/lib/terminology";

const InstitutionTypeContext = createContext<string>("k12");
const SetInstitutionTypeContext = createContext<(type: string) => void>(() => {});

export const InstitutionTypeProvider = InstitutionTypeContext.Provider;
export const SetInstitutionTypeProvider = SetInstitutionTypeContext.Provider;

export function useInstitutionType() {
  return useContext(InstitutionTypeContext);
}

export function useSetInstitutionType() {
  return useContext(SetInstitutionTypeContext);
}

export function useInstitutionTypeState() {
  const [institutionType, setInstitutionType] = useState("k12");

  useEffect(() => {
    window.api.settings.getUser().then((user) => {
      if (user?.institutionType) {
        setInstitutionType(user.institutionType);
      }
    });
  }, []);

  return { institutionType, setInstitutionType };
}

/** Hook that loads and manages the terminology config from the user record */
export function useTerminologyState() {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  const [terms, setTerms] = useState<TermMap>(getDefaultTerms(locale));
  const [config, setConfig] = useState<TerminologyConfig>({ preset: "k12", terms: getDefaultTerms(locale) });

  useEffect(() => {
    window.api.settings.getUser().then((user) => {
      if (user) {
        const parsed = parseTerminology(user.terminology ?? null, locale);
        setConfig(parsed);
        setTerms(parsed.terms);
      }
    });
  }, [locale]);

  function updateTerminology(newConfig: TerminologyConfig) {
    setConfig(newConfig);
    setTerms(newConfig.terms);
  }

  return { terms, config, updateTerminology };
}
