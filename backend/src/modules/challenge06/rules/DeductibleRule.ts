import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

export class DeductibleRule {

  evaluate(
    amount: number,
    deductible: number
  ): ExpenseRuleResult {

    const coveredAmount =
      Math.max(
        0,
        amount - deductible
      );

    return {

      passed: true,

      coveredAmount,

      memberPays:
        deductible,

      reason:
        deductible > 0
          ? "Deductible applied"
          : undefined,

    };

  }

}