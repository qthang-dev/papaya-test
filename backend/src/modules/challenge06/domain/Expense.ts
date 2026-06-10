import { BenefitType } from './Benefit';

export interface Expense {
  expenseId: string;

  date: string;

  benefitType: BenefitType;

  subBenefit: string;

  amount: number;

  diagnosis: string;

  provider: string;
}