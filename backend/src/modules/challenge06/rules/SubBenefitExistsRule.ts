import { CalculationContext } from '../engine/CalculationContext';
import { PolicyLookup } from '../services/PolicyLookup';
import { CalculationRule } from './Rule';

export class SubBenefitExistsRule implements CalculationRule {
  readonly name = 'SubBenefitExistsRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied) {
      return context;
    }

    const subBenefit = PolicyLookup.findSubBenefit(
      context.benefit,
      context.expense.subBenefit,
    );

    if (!subBenefit) {
      context.denied = true;
      context.eligibleAmount = 0;
      context.coveredAmount = 0;
      context.reasonCodes.push('SUB_BENEFIT_NOT_FOUND');
      context.reasonDetails.push(
        `Sub-benefit ${context.expense.subBenefit} is not covered under ${context.expense.benefitType}.`,
      );

      return context;
    }

    context.subBenefit = subBenefit;

    return context;
  }
}