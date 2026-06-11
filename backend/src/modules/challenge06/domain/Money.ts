export type Money = number;

/**
 * Money is represented as integer minor-free THB amount.
 * Example: 2500 means 2,500 THB.
 *
 * For production with decimals/currency conversion, replace this with
 * a Decimal-based Money value object.
 */
export function minMoney(...values: Money[]): Money {
  return Math.min(...values);
}

export function clampMoney(value: Money, min: Money, max: Money): Money {
  return Math.max(min, Math.min(value, max));
}