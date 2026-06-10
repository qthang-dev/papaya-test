import { describe, expect, it } from "vitest";

import { WaitingPeriodRule } from "../rules/WaitingPeriodRule";
import { CoverageContext } from "../domain/CoverageContext";

describe("WaitingPeriodRule", () => {
  it("should reject claim before waiting period", () => {
    // Arrange

    const context: CoverageContext = {
      member: {
        id: "MEM001",
        effectiveDate: new Date("2025-01-01"),
      },

      policy: {
        annualLimit: 100000,
        visitLimit: 10,
        copayPercentage: 20,
        waitingPeriodDays: 30,
      },

      claim: {
        claimDate: new Date("2025-01-15"),
        amount: 5000,
      },

      usedAnnualAmount: 0,
      usedVisits: 0,
    };

    const rule = new WaitingPeriodRule();

    // Act

    const result = rule.evaluate(context);

    // Assert

    expect(result.passed).toBe(false);
    expect(result.reason).toBe("Waiting period not satisfied");
  });

  it("should approve claim after waiting period", () => {
    // Arrange

    const context: CoverageContext = {
      member: {
        id: "MEM001",
        effectiveDate: new Date("2025-01-01"),
      },

      policy: {
        annualLimit: 100000,
        visitLimit: 10,
        copayPercentage: 20,
        waitingPeriodDays: 30,
      },

      claim: {
        claimDate: new Date("2025-02-15"),
        amount: 5000,
      },

      usedAnnualAmount: 0,
      usedVisits: 0,
    };

    const rule = new WaitingPeriodRule();

    // Act

    const result = rule.evaluate(context);

    // Assert

    expect(result.passed).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it("should approve claim exactly on waiting period boundary", () => {
  const context: CoverageContext = {
    member: {
      id: "MEM001",
      effectiveDate: new Date("2025-01-01"),
    },

    policy: {
      annualLimit: 100000,
      visitLimit: 10,
      copayPercentage: 20,
      waitingPeriodDays: 30,
    },

    claim: {
      claimDate: new Date("2025-01-31"),
      amount: 5000,
    },

    usedAnnualAmount: 0,
    usedVisits: 0,
  };

  const rule = new WaitingPeriodRule();

  const result = rule.evaluate(context);

  expect(result.passed).toBe(true);
});
});