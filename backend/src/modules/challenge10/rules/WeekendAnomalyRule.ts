import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';
import { SURGICAL_PROCEDURE_CODES } from '../services/FraudKnowledgeBase';
import { FraudRule } from './FraudRule';

export class WeekendAnomalyRule implements FraudRule {
  readonly name = 'weekend_anomaly' as const;

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined {
    if (!claim.isWeekend) {
      return undefined;
    }

    const hasSurgicalProcedure = claim.procedureCodes.some((procedureCode) =>
      SURGICAL_PROCEDURE_CODES.has(procedureCode),
    );

    if (!hasSurgicalProcedure) {
      return undefined;
    }

    const providerWeekendRatio =
      context.providerWeekendRatios.get(claim.providerId) ?? 0;

    if (providerWeekendRatio >= 0.05) {
      return undefined;
    }

    return {
      rule: this.name,
      severity: 3,
      evidence:
        `Weekend surgical anomaly detected. Claim contains surgical procedure(s) ` +
        `${claim.procedureCodes.join(', ')} on weekend date ${claim.claimDate}, while provider ${claim.providerId} ` +
        `has only ${(providerWeekendRatio * 100).toFixed(2)}% historical weekend volume.`,
    };
  }
}