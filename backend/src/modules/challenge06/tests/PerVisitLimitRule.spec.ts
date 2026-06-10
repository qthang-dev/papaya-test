import { describe, expect, it } from "vitest";

import { PerVisitLimitRule }
  from "../rules/PerVisitLimitRule";

import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

describe(
  "PerVisitLimitRule",
  () => {

    it(
      "should apply per visit limit when expense exceeds limit",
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

            subBenefits: [
              {
                name:
                  "Doctor Visit",

                limitPerVisit:
                  3000,
              },
            ],
          },

          state: {
            annualLimitRemaining:
              100000,

            visitRemaining:
              30,
          },
        };

        const rule =
          new PerVisitLimitRule();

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
          "Per visit limit applied"
        );
      }
    );

    it(
      "should cover full amount when expense is below limit",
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
            amount: 2000,
            diagnosis:
              "Acute bronchitis",
            provider:
              "Bangkok Hospital",
          },

          benefit: {
            type: "OUTPATIENT",

            annualLimit:
              100000,

            subBenefits: [
              {
                name:
                  "Doctor Visit",

                limitPerVisit:
                  3000,
              },
            ],
          },

          state: {
            annualLimitRemaining:
              100000,

            visitRemaining:
              30,
          },
        };

        const rule =
          new PerVisitLimitRule();

        const result =
          rule.evaluate(
            context
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(2000);

        expect(
          result.reason
        ).toBeUndefined();
      }
    );
  }
);