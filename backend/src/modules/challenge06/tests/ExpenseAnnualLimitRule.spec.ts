import { describe, expect, it } from "vitest";

import { ExpenseAnnualLimitRule }
  from "../rules/ExpenseAnnualLimitRule";

import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

describe(
  "ExpenseAnnualLimitRule",
  () => {

    it(
      "should cover full amount when annual limit is sufficient",
      () => {

        const context:
          ExpenseProcessingContext = {

          expense: {
            expenseId: "EXP-001",
            date: new Date(
              "2024-03-15"
            ),
            benefitType:
              "OUTPATIENT",
            subBenefit:
              "Doctor Visit",
            amount: 10000,
            diagnosis:
              "Acute bronchitis",
            provider:
              "Bangkok Hospital",
          },

          benefit: {
            type: "OUTPATIENT",
            annualLimit:
              100000,
            subBenefits: [],
          },

          state: {
            annualLimitRemaining:
              100000,
            visitRemaining:
              30,
          },
        };

        const rule =
          new ExpenseAnnualLimitRule();

        const result =
          rule.evaluate(
            context
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(10000);

        expect(
          result.reason
        ).toBeUndefined();
      }
    );

    it(
      "should partially cover when annual limit is lower than expense amount",
      () => {

        const context:
          ExpenseProcessingContext = {

          expense: {
            expenseId: "EXP-002",
            date: new Date(
              "2024-03-15"
            ),
            benefitType:
              "OUTPATIENT",
            subBenefit:
              "Doctor Visit",
            amount: 10000,
            diagnosis:
              "Acute bronchitis",
            provider:
              "Bangkok Hospital",
          },

          benefit: {
            type: "OUTPATIENT",
            annualLimit:
              100000,
            subBenefits: [],
          },

          state: {
            annualLimitRemaining:
              3000,
            visitRemaining:
              30,
          },
        };

        const rule =
          new ExpenseAnnualLimitRule();

        const result =
          rule.evaluate(
            context
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(3000);

        expect(
          result.reason
        ).toBe(
          "Annual limit exhausted"
        );
      }
    );

    it(
      "should deny when annual limit is zero",
      () => {

        const context:
          ExpenseProcessingContext = {

          expense: {
            expenseId: "EXP-003",
            date: new Date(
              "2024-03-15"
            ),
            benefitType:
              "OUTPATIENT",
            subBenefit:
              "Doctor Visit",
            amount: 5000,
            diagnosis:
              "Acute bronchitis",
            provider:
              "Bangkok Hospital",
          },

          benefit: {
            type: "OUTPATIENT",
            annualLimit:
              100000,
            subBenefits: [],
          },

          state: {
            annualLimitRemaining:
              0,
            visitRemaining:
              30,
          },
        };

        const rule =
          new ExpenseAnnualLimitRule();

        const result =
          rule.evaluate(
            context
          );

        expect(
          result.passed
        ).toBe(false);

        expect(
          result.coveredAmount
        ).toBe(0);
      }
    );

  }
);