import { ExpenseRule }
  from "./ExpenseRule";

import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

export class PerVisitLimitRule
  implements ExpenseRule {

  evaluate(
    context: ExpenseProcessingContext
  ): ExpenseRuleResult {

    const subBenefit =
      context.benefit.subBenefits.find(
        item =>
          item.name ===
          context.expense.subBenefit
      );

    if (!subBenefit) {

      return {
        passed: false,
        coveredAmount: 0,
        reason:
          "Sub benefit not found",
      };

    }

    if (
      !subBenefit.limitPerVisit
    ) {

      return {
        passed: true,
        coveredAmount:
          context.expense.amount,
      };

    }

    const coveredAmount =
      Math.min(
        context.expense.amount,
        subBenefit.limitPerVisit
      );

    return {
      passed: true,
      coveredAmount,
      reason:
        coveredAmount <
        context.expense.amount
          ? "Per visit limit applied"
          : undefined,
    };
  }
}