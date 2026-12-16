export const APP_TABS = ["Check", "Rewrite", "Support", "Learn"] as const;

export type Screen = (typeof APP_TABS)[number];

export type RiskLevel = "LOW" | "CAUTION" | "HIGH";

export type FindingSeverity = "caution" | "high";

export type ConcernCategory =
  | "Threats"
  | "Coercion"
  | "Manipulation"
  | "Bullying"
  | "Harassment"
  | "Personal information"
  | "Scam pressure"
  | "Self-harm";

export type Finding = {
  id: string;
  category: ConcernCategory;
  severity: FindingSeverity;
  title: string;
  explanation: string;
  advice: string;
  /** Short, locally generated excerpts. Sensitive values are masked. */
  evidence: string[];
};

export type SafetyResult = {
  level: RiskLevel;
  score: number;
  title: string;
  summary: string;
  findings: Finding[];
  suggestions: string[];
  isSelfHarmRisk: boolean;
  disclaimer: string;
};
