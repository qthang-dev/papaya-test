import { CalculationContext } from '../engine/CalculationContext';
import { CalculationRule } from './Rule';

export class CopayRule implements CalculationRule {
  readonly name = 'CopayRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied || !context.benefit) {
      return context;
    }

    const copay = context.policy.copay?.[context.benefit.type];

    if (!copay) {
      return context;
    }

    const copayBaseAmount = context.coveredAmount;

    if (copayBaseAmount <= 0) {
      return context;
    }

    if (copay.kind === 'PERCENTAGE') {
      const percentage = copay.percentage ?? 0;
      const rawCopayAmount = Math.round(
        (copayBaseAmount * percentage) / 100,
      );

      const copayAmount =
        copay.maxPerVisit !== undefined
          ? Math.min(rawCopayAmount, copay.maxPerVisit)
          : rawCopayAmount;

      context.copayAmount = copayAmount;
      context.coveredAmount = Math.max(copayBaseAmount - copayAmount, 0);

      if (copayAmount > 0) {
        context.reasonCodes.push('COPAY_APPLIED');
        context.reasonDetails.push(
          `${percentage}% copay applied. Member copay: ${copayAmount}.`,
        );
      }

      return context;
    }

    if (copay.kind === 'FIXED') {
      const fixedAmount = copay.fixedAmount ?? 0;
      const copayAmount = Math.min(fixedAmount, copayBaseAmount);

      context.copayAmount = copayAmount;
      context.coveredAmount = Math.max(copayBaseAmount - copayAmount, 0);

      if (copayAmount > 0) {
        context.reasonCodes.push('FIXED_COPAY_APPLIED');
        context.reasonDetails.push(
          `Fixed copay applied. Member copay: ${copayAmount}.`,
        );
      }
    }

    return context;
  }
}