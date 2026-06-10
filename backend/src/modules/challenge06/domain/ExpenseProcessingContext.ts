import { Expense }
  from "./Expense";

import { Benefit }
  from "./Benefit";

import { BenefitState }
  from "./BenefitState";

export interface ExpenseProcessingContext {

  expense: Expense;

  benefit: Benefit;

  state: BenefitState;

}