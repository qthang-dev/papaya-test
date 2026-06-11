import { ReasonCode } from './ReasonCode';

export type ClaimDecision =
  | 'APPROVED'
  | 'PARTIALLY_COVERED'
  | 'DENIED';

export interface ClaimResult {
  expenseId: string;

  submittedAmount: number;

  eligibleAmount: number;

  coveredAmount: number;

  deductibleAmount: number;

  copayAmount: number;

  memberPays: number;

  decision: ClaimDecision;

  reasonCodes: ReasonCode[];

  reason: string;

  remainingAnnualLimit?: number;

  remainingVisitLimit?: number;

  remainingSubBenefitLimit?: number;
}