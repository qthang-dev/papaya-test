import { CalculationContext } from '../engine/CalculationContext';
import { LimitTracker } from '../services/LimitTracker';
import { CalculationRule } from './Rule';

export class VisitLimitRule implements CalculationRule {
  readonly name = 'VisitLimitRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied || !context.benefit || !context.subBenefit) {
      return context;
    }

    const remainingVisits = LimitTracker.getRemainingVisits(
      context.state,
      context.benefit.type,
      context.subBenefit,
    );

    if (remainingVisits === undefined) {
      return context;
    }

    if (remainingVisits <= 0) {
      context.denied = true;
      context.eligibleAmount = 0;
      context.coveredAmount = 0;
      context.reasonCodes.push('VISIT_LIMIT_EXHAUSTED');
      context.reasonDetails.push(
        `${context.subBenefit.name} visit limit is exhausted.`,
      );

      return context;
    }

    return context;
  }
}