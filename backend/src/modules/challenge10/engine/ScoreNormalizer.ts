import { FraudFlag } from '../domain/FraudFlag';
import { getRuleWeight } from '../domain/RuleConfig';

export class ScoreNormalizer {
  static calculateRiskScore(flags: FraudFlag[]): number {
    if (flags.length === 0) {
      return 0;
    }

    const maxPossibleScore = 25;

    const weightedScore = flags.reduce((total, flag) => {
      const ruleWeight = getRuleWeight(flag.rule);

      return total + flag.severity * ruleWeight;
    }, 0);

    return Math.min(
      100,
      Math.round((weightedScore / maxPossibleScore) * 100),
    );
  }
}