export interface ExpenseRuleResult {

  passed: boolean;

  coveredAmount: number;

  copayAmount?: number;

  memberPays?: number;

  reason?: string;
}