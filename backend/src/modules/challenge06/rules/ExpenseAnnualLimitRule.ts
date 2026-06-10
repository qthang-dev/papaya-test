import { ExpenseRule }
  from "./ExpenseRule";

import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

export class ExpenseAnnualLimitRule
  implements ExpenseRule {

  evaluate(
    context: ExpenseProcessingContext
  ): ExpenseRuleResult {

    const remaining =
      context.state
        .annualLimitRemaining;

    const requested =
      context.expense.amount;

    const coveredAmount =
      Math.min(
        requested,
        remaining
      );

    return {

      passed:
        coveredAmount > 0,

      coveredAmount,

      reason:
        coveredAmount <
        requested
          ? "Annual limit exhausted"
          : undefined,

    };
  }
}