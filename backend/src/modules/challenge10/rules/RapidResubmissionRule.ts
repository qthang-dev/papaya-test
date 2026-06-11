import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { ClaimAnalytics } from '../services/ClaimAnalytics';
import { FraudRule } from './FraudRule';

export class RapidResubmissionRule implements FraudRule {
  readonly name = 'rapid_resubmission' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    const key = `${claim.memberId}|${claim.diagnosisCode}`;
    const relatedClaims = context.memberDiagnosisClaims.get(key) ?? [];

    const rapidMatch = relatedClaims.find((item) => {
      if (item.claimId === claim.claimId) {
        return false;
      }

      const days = ClaimAnalytics.daysBetween(claim.claimDate, item.claimDate);

      return days > 0 && days <= 7;
    });

    if (!rapidMatch) {
      return undefined;
    }

    const days = ClaimAnalytics.daysBetween(
      claim.claimDate,
      rapidMatch.claimDate,
    );

    return {
      rule: this.name,
      severity: 3,
      evidence:
        `Rapid re-submission detected for member ${claim.memberId} and diagnosis ${claim.diagnosisCode}. ` +
        `Claim ${claim.claimId} was submitted ${days.toFixed(1)} day(s) from claim ${rapidMatch.claimId}.`,
    };
  }
}