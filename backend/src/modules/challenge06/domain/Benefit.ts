export type BenefitType =
  | 'INPATIENT'
  | 'OUTPATIENT'
  | 'DENTAL'
  | 'MATERNITY'
  | 'VISION'
  | 'WELLNESS';

export interface SubBenefit {
  name: string;

  limitPerVisit?: number;
  limitPerEvent?: number;
  limitPerDay?: number;

  limitPerYear?: number;

  visitsPerYear?: number;
  maxDays?: number;
}

export interface Benefit {
  type: BenefitType;

  annualLimit?: number;
  lifetimeLimit?: number;

  waitingPeriodDays?: number;

  subBenefits: SubBenefit[];
}