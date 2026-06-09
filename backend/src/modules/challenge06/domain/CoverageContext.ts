import { Member } from "./Member";
import { Policy } from "./Policy";
import { Claim } from "./Claim";

export interface CoverageContext {
  member: Member;
  policy: Policy;
  claim: Claim;

  usedAnnualAmount: number;
  usedVisits: number;
}