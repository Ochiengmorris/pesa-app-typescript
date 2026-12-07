export const MAX_AMOUNT = 1_000_000;

/** Keeps digits and a single dot, with at most 2 decimals. */
export function sanitizeAmountInput(text: string): string {
  const cleaned = text.replace(/[^0-9.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join("").slice(0, 2)}`;
}

export function parseAmount(text: string): number {
  const value = parseFloat(text);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}

/** Returns an error message, or null when the amount is fine. */
export function validateAmount(amount: number): string | null {
  if (!(amount > 0)) return "Please enter a valid amount.";
  if (amount > MAX_AMOUNT) return "The maximum amount is KES 1,000,000.";
  return null;
}