import { CalculationContext } from '../engine/CalculationContext';
import { CalculationRule } from './Rule';

export class AnnualLimitRule implements CalculationRule {
  readonly name = 'AnnualLimitRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied) {
      return context;
    }

    const benefit = context.benefit;

    if (!benefit?.annualLimit) {
      return context;
    }

    const currentUsage = context.state.benefitUsage.get(benefit.type) ?? {
      usedAnnualAmount: 0,
    };

    const remainingAnnualLimit =
      benefit.annualLimit - currentUsage.usedAnnualAmount;

    if (remainingAnnualLimit <= 0) {
      context.denied = true;
      context.eligibleAmount = 0;
      context.coveredAmount = 0;
      context.reasonCodes.push('ANNUAL_LIMIT_EXHAUSTED');
      context.reasonDetails.push(
        `${benefit.type} annual limit is exhausted.`,
      );

      return context;
    }

    if (context.eligibleAmount > remainingAnnualLimit) {
      context.eligibleAmount = remainingAnnualLimit;
      context.reasonCodes.push('ANNUAL_LIMIT_PARTIAL');
      context.reasonDetails.push(
        `Eligible amount reduced to remaining annual limit: ${remainingAnnualLimit}.`,
      );
    }

    return context;
  }
}