/**
 * Shared financial derivations for order-level reconciliation.
 * Net shipping = shipping revenue + (negative) shipping fee deduction,
 * rounded to cents to avoid floating-point display artifacts.
 */
export function calcNetShipping(
  shippingRevenue: number,
  shippingFeeDeduction: number,
): number {
  return Number((shippingRevenue + shippingFeeDeduction).toFixed(2));
}
