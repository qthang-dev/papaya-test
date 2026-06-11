import { CalculationContext } from '../engine/CalculationContext';
import { CalculationRule } from './Rule';

export class DeductibleRule implements CalculationRule {
  readonly name = 'DeductibleRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied) {
      return context;
    }

    const annualDeductible = context.policy.deductible?.annualAmount ?? 0;

    if (annualDeductible <= 0) {
      context.coveredAmount = context.eligibleAmount;
      return context;
    }

    const remainingDeductible = Math.max(
      annualDeductible - context.state.deductibleUsed,
      0,
    );

    if (remainingDeductible <= 0) {
      context.coveredAmount = context.eligibleAmount;
      return context;
    }

    const deductibleAmount = Math.min(
      context.eligibleAmount,
      remainingDeductible,
    );

    context.deductibleAmount = deductibleAmount;
    context.coveredAmount = Math.max(
      context.eligibleAmount - deductibleAmount,
      0,
    );

    if (deductibleAmount > 0) {
      context.reasonCodes.push('DEDUCTIBLE_APPLIED');
      context.reasonDetails.push(
        `Deductible applied: ${deductibleAmount}.`,
      );
    }

    return context;
  }
}