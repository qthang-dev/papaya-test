import { BenefitState }
  from "./BenefitState";

export interface PolicyState {

  benefits:
    Record<
      string,
      BenefitState
    >;

}