import { CoverageContext } from "../domain/CoverageContext";
import { RuleResult } from "../domain/RuleResult";
import { CoverageRule } from "./CoverageRule";

export class WaitingPeriodRule
  implements CoverageRule
{
  private static readonly MILLISECONDS_PER_DAY =
    24 * 60 * 60 * 1000;

  evaluate(
    context: CoverageContext
  ): RuleResult {

    const elapsedDays =
      this.calculateElapsedDays(
        context.member.effectiveDate,
        context.claim.claimDate
      );

    if (
      elapsedDays <
      context.policy.waitingPeriodDays
    ) {
      return {
        passed: false,
        reason:
          "Waiting period not satisfied",
      };
    }

    return {
      passed: true,
    };
  }

  private calculateElapsedDays(
    effectiveDate: Date,
    claimDate: Date
  ): number {
    return (
      claimDate.getTime()
      -
      effectiveDate.getTime()
    ) / WaitingPeriodRule.MILLISECONDS_PER_DAY;
  }
}