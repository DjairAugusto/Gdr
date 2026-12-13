"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { AreaData, DomainData, OrgData, SignupData, TeamData } from "@/lib/types";

type OnboardingContextValue = {
  signup: SignupData;
  setSignup: (value: SignupData) => void;
  org: OrgData;
  setOrg: (value: OrgData) => void;
  area: AreaData;
  setArea: (value: AreaData) => void;
  domain: DomainData;
  setDomain: (value: DomainData) => void;
  team: TeamData;
  setTeam: (value: TeamData) => void;
};

const emptySignup: SignupData = { name: "", email: "", password: "" };
const emptyOrg: OrgData = { name: "", cnpj: "", sector: "", size: "", cnae: "" };
const emptyArea: AreaData = { name: "", owner: "" };
const emptyDomain: DomainData = { name: "", description: "" };
const emptyTeam: TeamData = { memberName: "", memberEmail: "", memberRole: "" };

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [signup, setSignupState] = useState<SignupData>(emptySignup);
  const [org, setOrgState] = useState<OrgData>(emptyOrg);
  const [area, setAreaState] = useState<AreaData>(emptyArea);
  const [domain, setDomainState] = useState<DomainData>(emptyDomain);
  const [team, setTeamState] = useState<TeamData>(emptyTeam);

  const setSignup = useCallback((value: SignupData) => setSignupState(value), []);
  const setOrg = useCallback((value: OrgData) => setOrgState(value), []);
  const setArea = useCallback((value: AreaData) => setAreaState(value), []);
  const setDomain = useCallback((value: DomainData) => setDomainState(value), []);
  const setTeam = useCallback((value: TeamData) => setTeamState(value), []);

  const value = useMemo(
    () => ({ signup, setSignup, org, setOrg, area, setArea, domain, setDomain, team, setTeam }),
    [signup, setSignup, org, setOrg, area, setArea, domain, setDomain, team, setTeam]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error("useOnboarding deve ser usado dentro de OnboardingProvider.");
  }

  return context;
}