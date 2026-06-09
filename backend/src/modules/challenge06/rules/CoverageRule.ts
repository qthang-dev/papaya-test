import { CoverageContext } from "../domain/CoverageContext";
import { RuleResult } from "../domain/RuleResult";

export interface CoverageRule {
  evaluate(context: CoverageContext): RuleResult;
}