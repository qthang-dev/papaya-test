import { CalculationContext } from '../engine/CalculationContext';
import { LimitTracker } from '../services/LimitTracker';
import { CalculationRule } from './Rule';

export class AnnualLimitPrecheckRule implements CalculationRule {
  readonly name = 'AnnualLimitPrecheckRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied || !context.benefit) {
      return context;
    }

    const remainingAnnualLimit = LimitTracker.getRemainingAnnualLimit(
      context.state,
      context.benefit,
    );

    if (remainingAnnualLimit === undefined) {
      return context;
    }

    if (remainingAnnualLimit <= 0) {
        context.denied = true;
        context.eligibleAmount = 0;
        context.coveredAmount = 0;
        context.reasonCodes.push('ANNUAL_LIMIT_EXHAUSTED');
        context.reasonDetails.push(
            `${context.benefit.type} annual limit is exhausted.`,
        );
    }

    return context;
  }
}