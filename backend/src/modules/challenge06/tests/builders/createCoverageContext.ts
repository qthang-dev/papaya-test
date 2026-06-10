import { CoverageContext } from "../../domain/CoverageContext";

interface Overrides {
  claimAmount?: number;
  usedAnnualAmount?: number;
  usedVisits?: number;
  claimDate?: Date;
  effectiveDate?: Date;
}

export function createCoverageContext(
  overrides: Overrides = {}
): CoverageContext {
  return {
    member: {
      id: "MEM001",
      effectiveDate:
        overrides.effectiveDate ??
        new Date("2025-01-01"),
    },

    policy: {
      annualLimit: 100000,
      visitLimit: 10,
      copayPercentage: 20,
      waitingPeriodDays: 30,
    },

    claim: {
      claimDate:
        overrides.claimDate ??
        new Date("2025-03-01"),

      amount:
        overrides.claimAmount ??
        5000,
    },

    usedAnnualAmount:
      overrides.usedAnnualAmount ?? 0,

    usedVisits:
      overrides.usedVisits ?? 0,
  };
}