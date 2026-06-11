import { CalculationContext } from '../engine/CalculationContext';

export interface CalculationRule {
  readonly name: string;

  apply(context: CalculationContext): CalculationContext;
}