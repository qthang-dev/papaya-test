import { CalculationContext } from '../engine/CalculationContext';
import { CalculationRule } from './Rule';

export class ExclusionRule implements CalculationRule {
  readonly name = 'ExclusionRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied) {
      return context;
    }

    const diagnosis = context.expense.diagnosis.toLowerCase();

    const matchedExclusion = context.policy.exclusions.find((exclusion) => {
      return diagnosis.includes(exclusion.toLowerCase());
    });

    if (!matchedExclusion) {
      return context;
    }

    context.denied = true;
    context.eligibleAmount = 0;
    context.coveredAmount = 0;
    context.reasonCodes.push('EXCLUSION_MATCHED');
    context.reasonDetails.push(
      `Claim denied because diagnosis matches exclusion: ${matchedExclusion}.`,
    );

    return context;
  }
}