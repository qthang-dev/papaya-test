import { ExpenseProcessingContext }
  from "../domain/ExpenseProcessingContext";

import { ExpenseResult }
  from "../domain/ExpenseResult";

import { ExpenseDecision }
  from "../domain/ExpenseDecision";

import { PerVisitLimitRule }
  from "../rules/PerVisitLimitRule";

import { CopayRule }
  from "../rules/CopayRule";

import { ExpenseAnnualLimitRule }
  from "../rules/ExpenseAnnualLimitRule";

export class ExpenseProcessor {

  private readonly perVisitRule =
    new PerVisitLimitRule();

  private readonly copayRule =
    new CopayRule();

  private readonly annualLimitRule =
    new ExpenseAnnualLimitRule();

  process(
    context: ExpenseProcessingContext
  ): ExpenseResult {

    const visitResult =
      this.perVisitRule.evaluate(
        context
      );

    if (!visitResult.passed) {

      return {

        expenseId:
          context.expense.expenseId,

        submittedAmount:
          context.expense.amount,

        coveredAmount: 0,

        copayAmount: 0,

        memberPays:
          context.expense.amount,

        decision:
          ExpenseDecision.DENIED,

        reason:
          visitResult.reason ??
          "Per visit limit failed",

        remainingAnnualLimit:
          context.state
            .annualLimitRemaining,

        remainingVisitLimit:
          context.state
            .visitRemaining,

      };
    }

    const copayResult =
      this.copayRule.evaluate(
        visitResult.coveredAmount,
        {
          percentage: 20,
          maxPerVisit: 500,
        }
      );

    const annualContext = {

      ...context,

      expense: {

        ...context.expense,

        amount:
          copayResult.coveredAmount,

      },

    };

    const annualResult =
      this.annualLimitRule.evaluate(
        annualContext
      );

    if (!annualResult.passed) {

      return {

        expenseId:
          context.expense.expenseId,

        submittedAmount:
          context.expense.amount,

        coveredAmount: 0,

        copayAmount:
          copayResult.copayAmount ?? 0,

        memberPays:
          context.expense.amount,

        decision:
          ExpenseDecision.DENIED,

        reason:
          annualResult.reason ??
          "Annual limit exhausted",

        remainingAnnualLimit:
          context.state
            .annualLimitRemaining,

        remainingVisitLimit:
          context.state
            .visitRemaining,

      };
    }

    context.state
      .annualLimitRemaining -=
      annualResult.coveredAmount;

    if (
      context.state
        .visitRemaining !==
      undefined
    ) {

      context.state
        .visitRemaining--;

    }

    const memberPays =
      context.expense.amount -
      annualResult.coveredAmount;

    return {

      expenseId:
        context.expense.expenseId,

      submittedAmount:
        context.expense.amount,

      coveredAmount:
        annualResult.coveredAmount,

      copayAmount:
        copayResult.copayAmount ?? 0,

      memberPays,

      decision:
        memberPays > 0
          ? ExpenseDecision.PARTIALLY_COVERED
          : ExpenseDecision.COVERED,

      reason:
        annualResult.reason ??
        copayResult.reason ??
        "Covered",

      remainingAnnualLimit:
        context.state
          .annualLimitRemaining,

      remainingVisitLimit:
        context.state
          .visitRemaining,

    };
  }
}