import { SubBenefit } from "./SubBenefit";

export interface Benefit {

  type: string;

  annualLimit?: number;

  lifetimeLimit?: number;

  waitingPeriodDays?: number;

  deductible?: number;

  subBenefits: SubBenefit[];

}