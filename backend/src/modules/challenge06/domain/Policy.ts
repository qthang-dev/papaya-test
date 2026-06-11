import { Benefit, BenefitType } from './Benefit';

export type CopayKind = 'PERCENTAGE' | 'FIXED';

export interface CopayRuleConfig {
  kind: CopayKind;

  percentage?: number;

  fixedAmount?: number;

  maxPerVisit?: number;
}

export interface DeductibleConfig {
  annualAmount: number;
}

export interface Policy {
  policyNumber: string;

  effectiveDate: string;
  expiryDate: string;

  currency: string;

  benefits: Benefit[];

  deductible?: DeductibleConfig;

  copay?: Partial<Record<BenefitType, CopayRuleConfig>>;

  exclusions: string[];
}