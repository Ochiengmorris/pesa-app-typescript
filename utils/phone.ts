/**
 * Normalises phone numbers to the format stored by the API.
 * Kenyan numbers become 2547XXXXXXXX; other international numbers keep
 * their digits.
 */
export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, ""); // drops +, spaces, dashes
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;
  if (digits.length === 9 && /^[71]/.test(digits)) return `254${digits}`;
  return digits;
}

/** The API accepts 9 to 15 digits. */
export const isValidPhone = (input: string) =>
  /^\d{9,15}$/.test(normalizePhone(input));