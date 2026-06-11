import { CalculatorOutput, BenefitSummary } from '../domain/CalculatorOutput';
import { ClaimDecision, ClaimResult } from '../domain/ClaimResult';
import { Benefit, SubBenefit } from '../domain/Benefit';
import { Expense } from '../domain/Expense';
import { Policy } from '../domain/Policy';

import {
  ClaimState,
  createInitialClaimState,
  getSubBenefitKey,
} from './ClaimState';

import {
  AnnualLimitCapRule,
  AnnualLimitPrecheckRule,
  BenefitExistsRule,
  CopayRule,
  DeductibleRule,
  ExclusionRule,
  SubBenefitExistsRule,
  SubBenefitLimitRule,
  VisitLimitRule,
  WaitingPeriodRule,
  CalculationRule,
} from '../rules';

import {
  CalculationContext,
  createCalculationContext,
} from './CalculationContext';

import { ExplanationBuilder } from '../services/ExplanationBuilder';
import { LimitTracker } from '../services/LimitTracker';

export class PolicyBenefitsCalculator {
  private readonly rules: CalculationRule[];

  constructor(rules?: CalculationRule[]) {
    this.rules =
      rules ??
      [
        new BenefitExistsRule(),
        new SubBenefitExistsRule(),

        new ExclusionRule(),
        new WaitingPeriodRule(),

        new VisitLimitRule(),
        new SubBenefitLimitRule(),

        new AnnualLimitPrecheckRule(),

        new DeductibleRule(),
        new CopayRule(),

        new AnnualLimitCapRule(),
      ];
  }

  calculate(policy: Policy, expenses: Expense[]): CalculatorOutput {
    const state = createInitialClaimState();

    const chronologicalExpenses = [...expenses].sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    const results = chronologicalExpenses.map((expense) => {
      const context = this.processExpense(policy, expense, state);
      const result = this.toClaimResult(context);

      if (!context.denied && context.eligibleAmount > 0) {
            LimitTracker.recordAcceptedClaim(context);
      }

      return result;
    });

    return {
      results,
      summary: this.buildSummary(policy, state),
    };
  }

  private processExpense(
    policy: Policy,
    expense: Expense,
    state: ClaimState,
  ): CalculationContext {
    let context = createCalculationContext(policy, expense, state);

    for (const rule of this.rules) {
      context = rule.apply(context);
    }

    if (
      !context.denied &&
      context.coveredAmount === context.eligibleAmount &&
      context.reasonCodes.length === 0
    ) {
      context.reasonCodes.push('APPROVED_FULLY');
    }

    return context;
  }

  private toClaimResult(context: CalculationContext): ClaimResult {
    const submittedAmount = context.expense.amount;
    const coveredAmount = Math.max(context.coveredAmount, 0);

    const memberPays = Math.max(submittedAmount - coveredAmount, 0);

    return {
      expenseId: context.expense.expenseId,

      submittedAmount,

      eligibleAmount: context.eligibleAmount,

      coveredAmount,

      deductibleAmount: context.deductibleAmount,

      copayAmount: context.copayAmount,

      memberPays,

      decision: this.resolveDecision(context),

      reasonCodes: context.reasonCodes,

      reason: ExplanationBuilder.build(context),

      remainingAnnualLimit: this.getRemainingAnnualLimitAfterClaim(context),

      remainingVisitLimit: this.getRemainingVisitLimitAfterClaim(context),

      remainingSubBenefitLimit:
        this.getRemainingSubBenefitLimitAfterClaim(context),
    };
  }

  private resolveDecision(context: CalculationContext): ClaimDecision {
    if (context.denied) {
      return 'DENIED';
    }

    if (context.coveredAmount === context.expense.amount) {
      return 'APPROVED';
    }

    return 'PARTIALLY_COVERED';
  }

  private getRemainingAnnualLimitAfterClaim(
    context: CalculationContext,
  ): number | undefined {
    if (!context.benefit || context.benefit.annualLimit === undefined) {
      return undefined;
    }

    const currentRemaining = LimitTracker.getRemainingAnnualLimit(
      context.state,
      context.benefit,
    );

    if (currentRemaining === undefined) {
      return undefined;
    }

    if (context.denied) {
      return currentRemaining;
    }

    return Math.max(currentRemaining - context.coveredAmount, 0);
  }

  private getRemainingVisitLimitAfterClaim(
    context: CalculationContext,
  ): number | undefined {
    if (!context.benefit || !context.subBenefit) {
      return undefined;
    }

    const currentRemaining = LimitTracker.getRemainingVisits(
      context.state,
      context.benefit.type,
      context.subBenefit,
    );

    if (currentRemaining === undefined) {
      return undefined;
    }

    if (context.denied || context.coveredAmount <= 0) {
      return currentRemaining;
    }

    return Math.max(currentRemaining - 1, 0);
  }

  private getRemainingSubBenefitLimitAfterClaim(
    context: CalculationContext,
  ): number | undefined {
    if (!context.benefit || !context.subBenefit) {
      return undefined;
    }

    const currentRemaining = LimitTracker.getRemainingSubBenefitLimit(
      context.state,
      context.benefit.type,
      context.subBenefit,
    );

    if (currentRemaining === undefined) {
      return undefined;
    }

    if (context.denied) {
      return currentRemaining;
    }

    return Math.max(currentRemaining - context.eligibleAmount, 0);
  }

  private buildSummary(policy: Policy, state: ClaimState): BenefitSummary[] {
    return policy.benefits.map((benefit) => {
      const usedAmount = LimitTracker.getUsedAnnualAmount(
        state,
        benefit.type,
      );

      const remainingAmount =
        benefit.annualLimit !== undefined
          ? Math.max(benefit.annualLimit - usedAmount, 0)
          : undefined;

      return {
        benefitType: benefit.type,
        limitAmount: benefit.annualLimit ?? benefit.lifetimeLimit,
        usedAmount,
        remainingAmount,
        subBenefits: benefit.subBenefits.map((subBenefit) =>
          this.buildSubBenefitSummary(benefit, subBenefit, state),
        ),
      };
    });
  }

  private buildSubBenefitSummary(
  benefit: Benefit,
  subBenefit: SubBenefit,
  state: ClaimState,
) {
  const key = getSubBenefitKey(benefit.type, subBenefit.name);

  const usage = state.subBenefitUsage.get(key) ?? {
    usedPaidAmount: 0,
    usedLimitAmount: 0,
    usedVisits: 0,
  };

  const remainingAmount =
    subBenefit.limitPerYear !== undefined
      ? Math.max(subBenefit.limitPerYear - usage.usedLimitAmount, 0)
      : undefined;

  const remainingVisits =
    subBenefit.visitsPerYear !== undefined
      ? Math.max(subBenefit.visitsPerYear - usage.usedVisits, 0)
      : undefined;

  return {
    name: subBenefit.name,

    usedAmount: usage.usedPaidAmount,

    usedLimitAmount: usage.usedLimitAmount,

    remainingAmount,

    usedVisits: usage.usedVisits,

    remainingVisits,
  };
}
}