import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

export class DuplicateClaimRule implements FraudRule {
  readonly name = 'duplicate_claim' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    const key = [
      claim.memberId,
      claim.providerId,
      claim.claimDate,
      claim.diagnosisCode,
    ].join('|');

    const matchingClaims = context.duplicateClaimKeys.get(key) ?? [];

    if (matchingClaims.length <= 1) {
      return undefined;
    }

    const duplicateClaimIds = matchingClaims
      .filter((item) => item.claimId !== claim.claimId)
      .map((item) => item.claimId);

    return {
      rule: this.name,
      severity: 5,
      evidence:
        `Duplicate claim pattern detected for member ${claim.memberId}, ` +
        `provider ${claim.providerId}, date ${claim.claimDate}, diagnosis ${claim.diagnosisCode}. ` +
        `Matching claim(s): ${duplicateClaimIds.join(', ')}.`,
    };
  }
}