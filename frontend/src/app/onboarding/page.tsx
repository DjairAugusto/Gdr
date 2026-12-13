"use client";

import { useState } from "react";

import Link from "next/link";

import { Brand } from "@/components/brand";
import { Breadcrumb, StepProgress } from "@/features/onboarding/components/progress";
import { STAGE_ORDER, type OnboardingStage } from "@/features/onboarding/constants";
import { OnboardingProvider, useOnboarding } from "@/features/onboarding/onboarding-context";
import { AreaStep } from "@/features/onboarding/steps/area-step";
import { DomainStep } from "@/features/onboarding/steps/domain-step";
import { DoneStep } from "@/features/onboarding/steps/done-step";
import { OrgStep } from "@/features/onboarding/steps/org-step";
import { SignupStep } from "@/features/onboarding/steps/signup-step";
import { TeamStep } from "@/features/onboarding/steps/team-step";

import styles from "./onboarding.module.css";

function OnboardingWizard() {
  const [stage, setStage] = useState<OnboardingStage>("org");
  const { org, area, domain, team } = useOnboarding();

  const index = STAGE_ORDER.indexOf(stage);
  const current = Math.min(index + 1, 5);
  const total = 5;

  function goNext() {
    const nextIndex = index + 1;
    if (nextIndex < STAGE_ORDER.length) {
      setStage(STAGE_ORDER[nextIndex]);
    }
  }

  function goBack() {
    const prevIndex = index - 1;
    if (prevIndex >= 0) {
      setStage(STAGE_ORDER[prevIndex]);
    }
  }

  const title = org.name || "Organização";
  const areaLabel = area.name || "Área";
  const domainLabel = domain.name || "Domínio";
  const teamLabel = team.memberName || "Equipe";

  const breadcrumbItems =
    stage === "org"
      ? []
      : stage === "signup"
        ? ["Organização", "Conta"]
        : stage === "area"
          ? [title, "Áreas"]
          : stage === "domain"
            ? [title, areaLabel, "Domínios"]
            : stage === "team"
              ? [title, areaLabel, domainLabel, "Equipe"]
              : [title, areaLabel, domainLabel, teamLabel];

  return (
    <div className={styles.authPage}>
      <div className="auth-card">
        <div className="auth-header">
          <Brand dark />
          <Link href="/" className="close-btn" aria-label="Fechar">
            ×
          </Link>
        </div>

        <StepProgress current={current} total={total} />
        {breadcrumbItems.length > 0 && <Breadcrumb items={breadcrumbItems} />}

        {stage === "org" && <OrgStep onNext={goNext} />}
        {stage === "signup" && <SignupStep onNext={goNext} onBack={goBack} />}
        {stage === "area" && <AreaStep onNext={goNext} onBack={goBack} />}
        {stage === "domain" && <DomainStep onNext={goNext} onBack={goBack} />}
        {stage === "team" && <TeamStep onNext={goNext} onBack={goBack} />}
        {stage === "done" && <DoneStep onBack={goBack} />}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <OnboardingProvider>
      <OnboardingWizard />
    </OnboardingProvider>
  );
}