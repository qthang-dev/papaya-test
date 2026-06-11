import { Benefit, BenefitType, SubBenefit } from '../domain/Benefit';
import { CalculationContext } from '../engine/CalculationContext';
import {
  ClaimState,
  getSubBenefitKey,
  SubBenefitUsageState,
} from '../engine/ClaimState';

const EMPTY_SUB_BENEFIT_USAGE: SubBenefitUsageState = {
  usedPaidAmount: 0,
  usedLimitAmount: 0,
  usedVisits: 0,
};

export class LimitTracker {
  static getUsedAnnualAmount(
    state: ClaimState,
    benefitType: BenefitType,
  ): number {
    return state.benefitUsage.get(benefitType)?.usedAnnualAmount ?? 0;
  }

  static getRemainingAnnualLimit(
    state: ClaimState,
    benefit: Benefit,
  ): number | undefined {
    if (benefit.annualLimit === undefined) {
      return undefined;
    }

    const usedAmount = this.getUsedAnnualAmount(state, benefit.type);

    return Math.max(benefit.annualLimit - usedAmount, 0);
  }

  static getSubBenefitUsage(
    state: ClaimState,
    benefitType: BenefitType,
    subBenefitName: string,
  ): SubBenefitUsageState {
    const key = getSubBenefitKey(benefitType, subBenefitName);

    return state.subBenefitUsage.get(key) ?? EMPTY_SUB_BENEFIT_USAGE;
  }

  static getRemainingSubBenefitLimit(
    state: ClaimState,
    benefitType: BenefitType,
    subBenefit: SubBenefit,
  ): number | undefined {
    if (subBenefit.limitPerYear === undefined) {
      return undefined;
    }

    const usage = this.getSubBenefitUsage(
      state,
      benefitType,
      subBenefit.name,
    );

    return Math.max(subBenefit.limitPerYear - usage.usedLimitAmount, 0);
  }

  static getRemainingVisits(
    state: ClaimState,
    benefitType: BenefitType,
    subBenefit: SubBenefit,
  ): number | undefined {
    if (subBenefit.visitsPerYear === undefined) {
      return undefined;
    }

    const usage = this.getSubBenefitUsage(
      state,
      benefitType,
      subBenefit.name,
    );

    return Math.max(subBenefit.visitsPerYear - usage.usedVisits, 0);
  }

  static recordAcceptedClaim(context: CalculationContext): void {
    if (!context.benefit || !context.subBenefit) {
      return;
    }

    if (context.denied || context.eligibleAmount <= 0) {
      return;
    }

    const benefitType = context.benefit.type;

    const currentBenefitUsage = context.state.benefitUsage.get(benefitType) ?? {
      usedAnnualAmount: 0,
    };

    context.state.benefitUsage.set(benefitType, {
      usedAnnualAmount:
        currentBenefitUsage.usedAnnualAmount + context.coveredAmount,
    });

    const subBenefitKey = getSubBenefitKey(
      benefitType,
      context.subBenefit.name,
    );

    const currentSubBenefitUsage =
      context.state.subBenefitUsage.get(subBenefitKey) ??
      EMPTY_SUB_BENEFIT_USAGE;

    context.state.subBenefitUsage.set(subBenefitKey, {
      usedPaidAmount:
        currentSubBenefitUsage.usedPaidAmount + context.coveredAmount,
      usedLimitAmount:
        currentSubBenefitUsage.usedLimitAmount + context.eligibleAmount,
      usedVisits: currentSubBenefitUsage.usedVisits + 1,
    });

    context.state.deductibleUsed += context.deductibleAmount;
  }
}