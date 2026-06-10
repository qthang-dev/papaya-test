import { BenefitType } from './Benefit';
import { ClaimResult } from './ClaimResult';

export interface SubBenefitSummary {
  name: string;

  usedAmount: number;

  remainingAmount?: number;

  usedVisits?: number;

  remainingVisits?: number;
}

export interface BenefitSummary {
  benefitType: BenefitType;

  limitAmount?: number;

  usedAmount: number;

  remainingAmount?: number;

  subBenefits: SubBenefitSummary[];
}

export interface CalculatorOutput {
  results: ClaimResult[];

  summary: BenefitSummary[];
}