import { Request, Response } from "express";

import { createCoverageCalculator }
  from "../factories/createCoverageCalculator";
import { ExpenseBatchProcessor } from "../services/ExpenseBatchProcessor";
import { Expense } from "../domain/Expense";
import { createPolicyState } from "../factories/createPolicyState";

export class CoverageController {

  calculate(
    req: Request,
    res: Response
  ) {

    const context = {
      ...req.body,

      member: {
        ...req.body.member,

        effectiveDate: new Date(
          req.body.member.effectiveDate
        ),
      },

      claim: {
        ...req.body.claim,

        claimDate: new Date(
          req.body.claim.claimDate
        ),
      },
    };

    const calculator =
      createCoverageCalculator();

    const result =
      calculator.calculate(context);

    return res.json(result);
  }

  processExpenses =
  (
    req: Request,
    res: Response
  ) => {

    try {

      const {
        policy,
        expenses,
      } = req.body;

      const processor =
        new ExpenseBatchProcessor();

      const state =
        createPolicyState(
        policy
      );

      const mappedExpenses =
        expenses.map(
          (
            expense: Expense
          ) => ({
            ...expense,

            date:
              new Date(
                expense.date
              ),
          })
        );

      const result =
        processor.process(
          policy,
          mappedExpenses,
          state
        );

      return res.json(
        result
      );

    } catch (error) {

      console.error(
        error
      );

      return res
        .status(500)
        .json({
          message:
            "Internal Server Error",
        });

    }

  };
}