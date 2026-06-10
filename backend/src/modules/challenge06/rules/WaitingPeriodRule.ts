import { CalculationContext } from '../engine/CalculationContext';
import { CalculationRule } from './Rule';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class WaitingPeriodRule implements CalculationRule {
  readonly name = 'WaitingPeriodRule';

  apply(context: CalculationContext): CalculationContext {
    if (context.denied) {
      return context;
    }

    const waitingPeriodDays = context.benefit?.waitingPeriodDays ?? 0;

    if (waitingPeriodDays <= 0) {
      return context;
    }

    const effectiveDate = new Date(context.policy.effectiveDate);
    const expenseDate = new Date(context.expense.date);

    const elapsedDays = Math.floor(
      (expenseDate.getTime() - effectiveDate.getTime()) / MS_PER_DAY,
    );

    if (elapsedDays >= waitingPeriodDays) {
      return context;
    }

    context.denied = true;
    context.eligibleAmount = 0;
    context.coveredAmount = 0;
    context.reasonCodes.push('WAITING_PERIOD_NOT_SERVED');
    context.reasonDetails.push(
      `${context.expense.benefitType} has a ${waitingPeriodDays}-day waiting period. ` +
        `Only ${elapsedDays} day(s) have elapsed since policy effective date.`,
    );

    return context;
  }
}