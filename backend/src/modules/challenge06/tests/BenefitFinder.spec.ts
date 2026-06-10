import {
  describe,
  it,
  expect
}
from "vitest";

import {
  BenefitFinder
}
from "../services/BenefitFinder";

describe(
  "BenefitFinder",
  () => {

    it(
      "should find benefit",
      () => {

        const finder =
          new BenefitFinder();

        const benefit =
          finder.findBenefit(
            {
              policyNumber:
                "P1",

              benefits: [
                {
                  type:
                    "OUTPATIENT",

                  subBenefits:
                    [],
                },
              ],
            },
            "OUTPATIENT"
          );

        expect(
          benefit.type
        ).toBe(
          "OUTPATIENT"
        );

      }
    );

  }
);