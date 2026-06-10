import { CalculationContext } from '../engine/CalculationContext';
import { LimitTracker } from '../services/LimitTracker';
import { CalculationRule } from './Rule';

export class AnnualLimitCapRule implements CalculationRule {
  readonly name = 'AnnualLimitCapRule';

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
      context.coveredAmount = 0;
      context.reasonCodes.push('ANNUAL_LIMIT_EXHAUSTED');
      context.reasonDetails.push(
        `${context.benefit.type} annual limit is exhausted.`,
      );

      return context;
    }

    if (context.coveredAmount > remainingAnnualLimit) {
      context.coveredAmount = remainingAnnualLimit;
      context.reasonCodes.push('ANNUAL_LIMIT_PARTIAL');
      context.reasonDetails.push(
        `Covered amount reduced to remaining annual limit: ${remainingAnnualLimit}.`,
      );
    }

    return context;
  }
}