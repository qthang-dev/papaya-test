import { ChallengePolicy }
  from "../domain/ChallengePolicy";

import { PolicyState }
  from "../domain/PolicyState";

export function createPolicyState(
  policy: ChallengePolicy
): PolicyState {

  const benefits =
    Object.fromEntries(

      policy.benefits.map(
        benefit => [

          benefit.type,

          {

            annualLimitRemaining:
              benefit.annualLimit ??
              benefit.lifetimeLimit ??
              0,

            effectiveDate:
              policy.effectiveDate,

          },

        ]
      )

    );

  return {
    benefits,
  };

}