import { describe, expect, it }
  from "vitest";

import { ExpenseBatchProcessor }
  from "../services/ExpenseBatchProcessor";

describe(
  "ExpenseBatchProcessor",
  () => {

    it(
      "should process expenses chronologically and consume annual limit",
      () => {

        const processor =
          new ExpenseBatchProcessor();

        const expenses = [

          {
            expenseId:
              "EXP-002",

            date:
              new Date(
                "2024-02-01"
              ),

            benefitType:
              "OUTPATIENT",

            subBenefit:
              "Doctor Visit",

            amount: 6000,

            diagnosis:
              "Flu",

            provider:
              "Hospital A",
          },

          {
            expenseId:
              "EXP-001",

            date:
              new Date(
                "2024-01-01"
              ),

            benefitType:
              "OUTPATIENT",

            subBenefit:
              "Doctor Visit",

            amount: 6000,

            diagnosis:
              "Flu",

            provider:
              "Hospital A",
          },

        ];

        const benefit = {

            type:
                "OUTPATIENT",

            annualLimit:
                10000,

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

            };

        const state = {

          annualLimitRemaining:
            10000,

          visitRemaining:
            30,

        };

        const batchResult =
          processor.process(
            expenses,
            benefit,
            state
          );

        const results =
          batchResult.results;

        expect(
          results
        ).toHaveLength(2);

        expect(
          results[0]
            .expenseId
        ).toBe(
          "EXP-001"
        );

        expect(
          results[1]
            .expenseId
        ).toBe(
          "EXP-002"
        );

        expect(
          results[0]
            .coveredAmount
        ).toBeGreaterThan(0);

        expect(
          results[1]
            .coveredAmount
        ).toBeGreaterThan(0);

        expect(
          batchResult.summary
            .annualLimitRemaining
        ).toBeGreaterThanOrEqual(
          0
        );

        expect(
          batchResult.summary
            .visitRemaining
        ).toBeLessThan(
          30
        );

      }
    );

  }
);