import { addMonths, addYears } from "date-fns";
import type { VerificationMilestone } from "@/types/database";

export const MILESTONE_LABELS: Record<VerificationMilestone, string> = {
  "6mo": "6 Months",
  "12mo": "12 Months",
  "3yr": "3 Years",
};

export function getDueDate(
  installedDate: string | Date,
  milestone: VerificationMilestone
): Date {
  const base = new Date(installedDate);
  switch (milestone) {
    case "6mo":
      return addMonths(base, 6);
    case "12mo":
      return addMonths(base, 12);
    case "3yr":
      return addYears(base, 3);
  }
}

export const CONDITION_RATINGS = [
  { value: 1, label: "Poor - Not functional" },
  { value: 2, label: "Fair - Partially functional" },
  { value: 3, label: "Good - Functional with issues" },
  { value: 4, label: "Very Good - Fully functional" },
  { value: 5, label: "Excellent - Like new" },
] as const;

export const COUNTRIES = [
  "Kenya",
  "Tanzania",
  "Uganda",
  "Rwanda",
  "Ethiopia",
  "Other",
] as const;

export const PROJECT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "decommissioned", label: "Decommissioned" },
] as const;
