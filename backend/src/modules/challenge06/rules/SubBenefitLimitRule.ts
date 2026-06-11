import { CalculationContext } from '../engine/CalculationContext';
import { LimitTracker } from '../services/LimitTracker';
import { CalculationRule } from './Rule';

export class SubBenefitLimitRule implements CalculationRule {
  readonly name = 'SubBenefitLimitRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied || !context.benefit || !context.subBenefit) {
      return context;
    }

    const subBenefit = context.subBenefit;

    const perClaimLimit =
      subBenefit.limitPerVisit ??
      subBenefit.limitPerEvent ??
      subBenefit.limitPerDay;

    if (
      perClaimLimit !== undefined &&
      context.eligibleAmount > perClaimLimit
    ) {
      context.eligibleAmount = perClaimLimit;
      context.reasonCodes.push('PER_VISIT_LIMIT_APPLIED');
      context.reasonDetails.push(
        `Eligible amount reduced to ${perClaimLimit} due to ${subBenefit.name} per-claim limit.`,
      );
    }

    const remainingSubBenefitLimit =
      LimitTracker.getRemainingSubBenefitLimit(
        context.state,
        context.benefit.type,
        subBenefit,
      );

    if (remainingSubBenefitLimit === undefined) {
      return context;
    }

    if (remainingSubBenefitLimit <= 0) {
      context.denied = true;
      context.eligibleAmount = 0;
      context.coveredAmount = 0;
      context.reasonCodes.push('SUB_BENEFIT_LIMIT_EXHAUSTED');
      context.reasonDetails.push(
        `${subBenefit.name} yearly limit is exhausted.`,
      );

      return context;
    }

    if (context.eligibleAmount > remainingSubBenefitLimit) {
      context.eligibleAmount = remainingSubBenefitLimit;
      context.reasonCodes.push('SUB_BENEFIT_LIMIT_PARTIAL');
      context.reasonDetails.push(
        `Eligible amount reduced to remaining ${subBenefit.name} limit: ${remainingSubBenefitLimit}.`,
      );
    }

    return context;
  }
}