import { BenefitType } from '../domain/Benefit';

export interface BenefitUsageState {
  usedAnnualAmount: number;
}

export interface SubBenefitUsageState {
  usedAmount: number;
  usedVisits: number;
}

export interface ClaimState {
  deductibleUsed: number;

  benefitUsage: Map<BenefitType, BenefitUsageState>;

  subBenefitUsage: Map<string, SubBenefitUsageState>;
}

export function createInitialClaimState(): ClaimState {
  return {
    deductibleUsed: 0,
    benefitUsage: new Map(),
    subBenefitUsage: new Map(),
  };
}

export function getSubBenefitKey(
  benefitType: BenefitType,
  subBenefitName: string,
): string {
  return `${benefitType}:${subBenefitName}`;
}