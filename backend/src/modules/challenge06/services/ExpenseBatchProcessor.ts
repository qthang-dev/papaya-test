import { Expense }
  from "../domain/Expense";

import { ExpenseBatchResult }
  from "../domain/ExpenseBatchResult";

import { ExpenseProcessor }
  from "./ExpenseProcessor";
import { ChallengePolicy } from "../domain/ChallengePolicy";
import { PolicyState } from "../domain/PolicyState";
import { BenefitFinder } from "./BenefitFinder";

export class ExpenseBatchProcessor {

  private readonly processor =
    new ExpenseProcessor();

  private readonly benefitFinder =
  new BenefitFinder();

  process(
  policy: ChallengePolicy,
  expenses: Expense[],
  state: PolicyState
): ExpenseBatchResult {

  const sortedExpenses =
    [...expenses].sort(
      (a, b) =>
        a.date.getTime()
        -
        b.date.getTime()
    );

  const results =
    sortedExpenses.map(
      expense => {

        const benefit =
          this.benefitFinder
            .findBenefit(
              policy,
              expense.benefitType
            );

        const benefitState =
          state.benefits[
            benefit.type
          ];

        return this.processor.process(
          {
            expense,

            benefit,

            state:
              benefitState,
          }
        );

      }
    );

  return {

    results,

    summary:
      state,

  };

}
}