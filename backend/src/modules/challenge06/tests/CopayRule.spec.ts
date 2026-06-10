import { describe, expect, it } from "vitest";

import { CopayRule } from "../rules/CopayRule";

describe(
  "CopayRule",
  () => {

    it(
      "should apply percentage copay with max per visit",
      () => {

        const rule =
          new CopayRule();

        const result =
          rule.evaluate(
            2500,
            {
              percentage: 20,
              maxPerVisit: 500,
            }
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(2000);

        expect(
          result.copayAmount
        ).toBe(500);

        expect(
          result.memberPays
        ).toBe(500);
      }
    );

    it(
      "should apply percentage copay below max limit",
      () => {

        const rule =
          new CopayRule();

        const result =
          rule.evaluate(
            1000,
            {
              percentage: 20,
              maxPerVisit: 500,
            }
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(800);

        expect(
          result.copayAmount
        ).toBe(200);

        expect(
          result.memberPays
        ).toBe(200);
      }
    );

    it(
      "should apply fixed copay amount",
      () => {

        const rule =
          new CopayRule();

        const result =
          rule.evaluate(
            1000,
            {
              fixedAmount: 100,
            }
          );

        expect(
          result.passed
        ).toBe(true);

        expect(
          result.coveredAmount
        ).toBe(900);

        expect(
          result.copayAmount
        ).toBe(100);

        expect(
          result.memberPays
        ).toBe(100);
      }
    );

  }
);