import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

export class PhantomBillingRule implements FraudRule {
  readonly name = 'phantom_billing' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    const key = `${claim.providerId}|${claim.claimDate}`;
    const claimsOnSameDay = context.providerDailyClaims.get(key) ?? [];

    if (claimsOnSameDay.length <= 30) {
      return undefined;
    }

    return {
      rule: this.name,
      severity: 5,
      evidence:
        `Provider ${claim.providerId} submitted ${claimsOnSameDay.length} claims on ${claim.claimDate}, ` +
        `exceeding the phantom billing threshold of 30 claims per day.`,
    };
  }
}