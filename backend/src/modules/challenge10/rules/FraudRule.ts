import { Claim } from '../domain/Claim';
import { FraudFlag } from '../domain/FraudFlag';
import { FraudContext } from '../engine/FraudContext';

export interface FraudRule {
  readonly name: FraudFlag['rule'];

  evaluate(claim: Claim, context: FraudContext): FraudFlag | undefined;
}