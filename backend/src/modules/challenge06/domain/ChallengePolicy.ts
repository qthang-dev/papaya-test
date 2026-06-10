import { Benefit }
  from "./Benefit";

export interface ChallengePolicy {

  policyNumber: string;

  effectiveDate: Date;

  benefits: Benefit[];

}