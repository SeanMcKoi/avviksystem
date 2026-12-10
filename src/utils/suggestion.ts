import type { SeverityType } from "../types/Deviation";
import { CATEGORIES, SEVERITIES } from "../types/Deviation";

export type Suggestion = {
  title: string;
  description: string;
  category: string;
  severity: SeverityType;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// AI-svaret kan inneholde hva som helst, så vi godtar bare kjente verdier.
export function cleanSuggestion(raw: unknown): Suggestion {
  const values = (
    raw && typeof raw === "object" ? raw : {}
  ) as Record<string, unknown>;

  const category = text(values.category);
  const severity = SEVERITIES.find((item) => item === values.severity);

  return {
    title: text(values.title) || "Mulig avvik",
    description: text(values.description),
    category: CATEGORIES.includes(category) ? category : "Annet",
    severity: severity ?? "Middels",
  };
}
