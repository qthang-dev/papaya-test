import { CalculationContext } from '../engine/CalculationContext';

export class ExplanationBuilder {
  static build(context: CalculationContext): string {
    if (context.reasonDetails.length === 0) {
      return `Claim approved. Covered amount: ${context.coveredAmount}.`;
    }

    return context.reasonDetails.join(' ');
  }
}