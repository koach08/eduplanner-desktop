import { createContext, useContext } from "react";
import type { TermMap } from "@/lib/terminology";
import { getDefaultTerms } from "@/lib/terminology";

const TerminologyContext = createContext<TermMap>(getDefaultTerms("en"));

export const TerminologyProvider = TerminologyContext.Provider;

export function useTerminology(): TermMap {
  return useContext(TerminologyContext);
}
