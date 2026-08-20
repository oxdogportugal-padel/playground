const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "EUR";
const LOCALE = process.env.NEXT_PUBLIC_LOCALE || "en-PT";

export function formatMoney(amount: number) {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY }).format(amount);
}
