import { Benefit, SubBenefit } from '../domain/Benefit';
import { Expense } from '../domain/Expense';
import { Policy } from '../domain/Policy';
import { ReasonCode } from '../domain/ReasonCode';
import { ClaimState } from './ClaimState';

export interface CalculationContext {
  policy: Policy;

  expense: Expense;

  state: ClaimState;

  benefit?: Benefit;

  subBenefit?: SubBenefit;

  eligibleAmount: number;

  coveredAmount: number;

  deductibleAmount: number;

  copayAmount: number;

  denied: boolean;

  reasonCodes: ReasonCode[];

  reasonDetails: string[];
}

export function createCalculationContext(
  policy: Policy,
  expense: Expense,
  state: ClaimState,
): CalculationContext {
  return {
    policy,
    expense,
    state,

    eligibleAmount: expense.amount,
    coveredAmount: 0,
    deductibleAmount: 0,
    copayAmount: 0,

    denied: false,

    reasonCodes: [],
    reasonDetails: [],
  };
}