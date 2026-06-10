import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

import { ExpenseRuleResult }
  from "../domain/ExpenseRuleResult";

export interface ExpenseRule {

  evaluate(
    context: ExpenseProcessingContext
  ): ExpenseRuleResult;

}