import { BenefitBalance }
  from "./BenefitBalance";

export interface CoverageSummary {

  remainingBenefits:
    Record<
      string,
      BenefitBalance
    >;

}