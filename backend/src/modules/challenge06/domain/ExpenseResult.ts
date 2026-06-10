import { ExpenseDecision } from "./ExpenseDecision";

export interface ExpenseResult {

  expenseId: string;

  submittedAmount: number;

  coveredAmount: number;

  copayAmount: number;

  memberPays: number;

  decision: ExpenseDecision;

  reason: string;

  remainingAnnualLimit: number;

  remainingVisitLimit?: number;
}