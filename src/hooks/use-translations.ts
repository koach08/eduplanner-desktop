import { useTranslation } from "react-i18next";
import { useCallback } from "react";
import { useTerminology } from "./use-terminology";
import { replaceTermTokens } from "@/lib/terminology";

/**
 * Compatibility wrapper that mimics next-intl's useTranslations(namespace) API.
 * Usage: const t = useTranslations("students");
 *        t("title") -> looks up "students.title"
 *
 * Post-processes the result to replace {{term:xxx}} tokens with the user's
 * configured terminology.
 */
export function useTranslations(namespace?: string) {
  const { t: rawT } = useTranslation();
  const terms = useTerminology();

  const t = useCallback(
    (key: string, params?: Record<string, unknown>) => {
      const fullKey = namespace ? `${namespace}.${key}` : key;
      const result = rawT(fullKey, params as Record<string, string>);
      return replaceTermTokens(result, terms);
    },
    [namespace, rawT, terms]
  );

  return t;
}
