import { CoverageCalculator } from "../../services/CoverageCalculator";

import { WaitingPeriodRule }
  from "../../rules/WaitingPeriodRule";

import { AnnualLimitRule }
  from "../../rules/AnnualLimitRule";

import { VisitLimitRule }
  from "../../rules/VisitLimitRule";

export function createCalculator() {
  return new CoverageCalculator([
    new WaitingPeriodRule(),
    new AnnualLimitRule(),
    new VisitLimitRule(),
  ]);
}