import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { FraudRule } from './FraudRule';

const AUTO_APPROVAL_THRESHOLD = 50000;
const LOWER_BOUND = AUTO_APPROVAL_THRESHOLD * 0.95;

export class AmountClusteringRule implements FraudRule {
  readonly name = 'amount_clustering' as const;

  evaluate(claim: Claim, _context: FraudContext): FraudFlag | undefined {
    const amount = claim.submittedAmount;

    if (amount < LOWER_BOUND || amount >= AUTO_APPROVAL_THRESHOLD) {
      return undefined;
    }

    const thresholdRatio = (amount / AUTO_APPROVAL_THRESHOLD) * 100;

    return {
      rule: this.name,
      severity: 2,
      evidence:
        `Amount clustering detected. Submitted amount ${amount} is ${thresholdRatio.toFixed(
          2,
        )}% of the ${AUTO_APPROVAL_THRESHOLD} auto-approval threshold.`,
    };
  }
}