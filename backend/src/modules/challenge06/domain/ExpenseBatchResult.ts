import { ExpenseResult } from "./ExpenseResult";

export interface ExpenseBatchResult {

  results: ExpenseResult[];

  summary: {

    annualLimitRemaining: number;

    visitRemaining?: number;

  };

}