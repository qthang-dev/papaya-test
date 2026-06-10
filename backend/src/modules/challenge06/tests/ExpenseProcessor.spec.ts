import {
  describe,
  expect,
  it,
} from "vitest";

import { ExpenseProcessor }
  from "../services/ExpenseProcessor";

import { ExpenseDecision }
  from "../domain/ExpenseDecision";

describe(
  "ExpenseProcessor",
  () => {

    it(
      "should apply per visit limit and copay",
      () => {

        const processor =
          new ExpenseProcessor();

        const context = {

          expense: {

            expenseId:
              "EXP-001",

            date:
              new Date(
                "2024-03-15"
              ),

            benefitType:
              "OUTPATIENT",

            subBenefit:
              "Doctor Visit",

            amount: 6000,

            diagnosis:
              "Acute bronchitis",

            provider:
              "Bangkok Hospital",

          },

          benefit: {

            type:
              "OUTPATIENT",

            annualLimit:
              100000,

            subBenefits: [

              {
                name:
                  "Doctor Visit",

                limitPerVisit:
                  3000,

                visitsPerYear:
                  30,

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

        const result =
          processor.process(
            context
          );

        expect(
          result.expenseId
        ).toBe(
          "EXP-001"
        );

        expect(
          result.submittedAmount
        ).toBe(
          6000
        );

        /**
         * Per visit limit:
         * 6000 -> 3000
         *
         * Copay:
         * 20% of 3000 = 600
         * max 500
         *
         * Covered:
         * 3000 - 500 = 2500
         */
        expect(
        result.coveredAmount
        ).toBe(2500);

        expect(
        result.copayAmount
        ).toBe(500);

        expect(
        result.memberPays
        ).toBe(3500);

        expect(
        result.decision
        ).toBe(
        ExpenseDecision.PARTIALLY_COVERED
        );

      }
    );

    it(
      "should deny when sub benefit is not found",
      () => {

        const processor =
          new ExpenseProcessor();

        const context = {

          expense: {

            expenseId:
              "EXP-002",

            date:
              new Date(),

            benefitType:
              "OUTPATIENT",

            subBenefit:
              "Unknown Benefit",

            amount:
              2000,

            diagnosis:
              "Flu",

            provider:
              "Hospital A",

          },

          benefit: {

            type:
              "OUTPATIENT",

            annualLimit:
              100000,

            subBenefits: [],

          },

          state: {

            annualLimitRemaining:
              100000,

          },

        };

        const result =
          processor.process(
            context
          );

        expect(
          result.decision
        ).toBe(
          ExpenseDecision
            .DENIED
        );

        expect(
          result.coveredAmount
        ).toBe(
          0
        );

        expect(
          result.reason
        ).toContain(
          "Sub benefit"
        );

      }
    );

  }
);