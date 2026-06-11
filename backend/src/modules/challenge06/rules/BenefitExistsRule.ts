import { CalculationContext } from '../engine/CalculationContext';
import { PolicyLookup } from '../services/PolicyLookup';
import { CalculationRule } from './Rule';

export class BenefitExistsRule implements CalculationRule {
  readonly name = 'BenefitExistsRule';

  apply(context: CalculationContext): CalculationContext {
    const benefit = PolicyLookup.findBenefit(
      context.policy,
      context.expense.benefitType,
    );

    if (!benefit) {
      context.denied = true;
      context.eligibleAmount = 0;
      context.coveredAmount = 0;
      context.reasonCodes.push('BENEFIT_NOT_FOUND');
      context.reasonDetails.push(
        `Benefit type ${context.expense.benefitType} is not covered by this policy.`,
      );

      return context;
    }

    context.benefit = benefit;

    return context;
  }
}