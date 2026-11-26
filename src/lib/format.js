/** Format amounts in Bangladeshi Taka (৳ after the number). */
export function formatPrice(n) {
  return `${Number(n || 0).toLocaleString('en-BD')} ৳`;
}
