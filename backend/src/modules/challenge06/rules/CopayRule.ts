import { Copay }
  from "../domain/Copay";

import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

export class CopayRule {

  evaluate(
    amount: number,
    copay: Copay
  ): ExpenseRuleResult {

    let copayAmount = 0;

    if (
      copay.fixedAmount !==
      undefined
    ) {

      copayAmount =
        copay.fixedAmount;

    } else if (
      copay.percentage !==
      undefined
    ) {

      copayAmount =
        amount *
        copay.percentage /
        100;

      if (
        copay.maxPerVisit !==
        undefined
      ) {

        copayAmount =
          Math.min(
            copayAmount,
            copay.maxPerVisit
          );

      }

    }

    copayAmount =
      Math.min(
        copayAmount,
        amount
      );

    const coveredAmount =
      amount -
      copayAmount;

    return {

      passed: true,

      coveredAmount,

      copayAmount,

      memberPays:
        copayAmount,

      reason:
        copayAmount > 0
          ? "Copay applied"
          : undefined,

    };
  }
}