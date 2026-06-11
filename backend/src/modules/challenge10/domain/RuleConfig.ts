import { FraudRuleName } from './FraudFlag';

export interface RuleWeightConfig {
  rule: FraudRuleName;
  weight: number;
}

export const DEFAULT_RULE_WEIGHTS: RuleWeightConfig[] = [
  {
    rule: 'duplicate_claim',
    weight: 5,
  },
  {
    rule: 'phantom_billing',
    weight: 5,
  },
  {
    rule: 'upcoding',
    weight: 4,
  },
  {
    rule: 'diagnosis_procedure_mismatch',
    weight: 4,
  },
  {
    rule: 'unbundling',
    weight: 3,
  },
  {
    rule: 'rapid_resubmission',
    weight: 3,
  },
  {
    rule: 'weekend_anomaly',
    weight: 3,
  },
  {
    rule: 'amount_clustering',
    weight: 2,
  },
];

export function getRuleWeight(ruleName: FraudRuleName): number {
  const rule = DEFAULT_RULE_WEIGHTS.find((item) => item.rule === ruleName);

  return rule?.weight ?? 1;
}