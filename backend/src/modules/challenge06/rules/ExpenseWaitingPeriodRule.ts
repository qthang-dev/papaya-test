import { ExpenseRule }
  from "./ExpenseRule";

import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

export class ExpenseWaitingPeriodRule
  implements ExpenseRule {

  evaluate(
    context: ExpenseProcessingContext
  ): ExpenseRuleResult {

    const waitingPeriodDays =
      context.benefit
        .waitingPeriodDays;

    if (
      !waitingPeriodDays
    ) {

      return {

        passed: true,

        coveredAmount:
          context.expense.amount,

      };

    }

    const millisecondsPerDay =
      1000 * 60 * 60 * 24;

    const elapsedDays =
      (
        context.expense.date
          .getTime()
        -
        context.state
          .effectiveDate
          .getTime()
      )
      /
      millisecondsPerDay;

    if (
      elapsedDays <
      waitingPeriodDays
    ) {

      return {

        passed: false,

        coveredAmount: 0,

        reason:
          "Waiting period not satisfied",

      };

    }

    return {

      passed: true,

      coveredAmount:
        context.expense.amount,

    };

  }

}