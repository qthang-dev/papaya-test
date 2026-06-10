import { Claim } from '../domain/Claim';
import { FraudResult } from '../domain/FraudResult';

import { BUNDLED_PROCEDURE_MAP, VALID_DIAGNOSIS_PROCEDURE_PAIRS } from '../services/FraudKnowledgeBase';
import { ClaimAnalytics } from '../services/ClaimAnalytics';

import { ScoreNormalizer } from './ScoreNormalizer';

import {
  AmountClusteringRule,
  DiagnosisProcedureMismatchRule,
  DuplicateClaimRule,
  FraudRule,
  PhantomBillingRule,
  RapidResubmissionRule,
  UnbundlingRule,
  UpcodingRule,
  WeekendAnomalyRule,
} from '../rules';

export class FraudScoringEngine {
  private readonly rules: FraudRule[];

  constructor(rules?: FraudRule[]) {
    this.rules =
      rules ??
      [
        new DuplicateClaimRule(),
        new RapidResubmissionRule(),
        new UpcodingRule(),
        new UnbundlingRule(),
        new PhantomBillingRule(),
        new WeekendAnomalyRule(),
        new DiagnosisProcedureMismatchRule(),
        new AmountClusteringRule(),
      ];
  }

  scoreClaims(claims: Claim[]): FraudResult[] {
    const context = ClaimAnalytics.buildContext(
      claims,
      BUNDLED_PROCEDURE_MAP,
      VALID_DIAGNOSIS_PROCEDURE_PAIRS,
    );

    const results = claims.map((claim) => {
      const flags = this.rules
        .map((rule) => rule.evaluate(claim, context))
        .filter((flag): flag is NonNullable<typeof flag> => flag !== undefined);

      return {
        claimId: claim.claimId,
        riskScore: ScoreNormalizer.calculateRiskScore(flags),
        flags,
      };
    });

    return results.sort((a, b) => {
      if (b.riskScore !== a.riskScore) {
        return b.riskScore - a.riskScore;
      }

      return a.claimId.localeCompare(b.claimId);
    });
  }
}