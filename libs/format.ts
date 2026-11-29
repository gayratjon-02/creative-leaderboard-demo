const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (value: number): string => `$${whole.format(value)}`;

export const cpaText = (value: number | null): string =>
  value === null ? "n/a" : `$${cents.format(value)}`;

export const roasText = (value: number | null): string =>
  value === null ? "n/a" : `${value.toFixed(2)}x`;

export const percent = (value: number | null): string =>
  value === null ? "n/a" : `${Math.round(value * 100)}%`;

/** Share of a total, never rounding a real amount down to 0%. */
export function share(part: number, total: number): string {
  if (total <= 0 || part <= 0) return "0%";
  const value = (part / total) * 100;
  if (value < 1) return "<1%";
  if (value > 99 && value < 100) return ">99%";
  return `${Math.round(value)}%`;
}

/** Empty, negative or unreadable input counts as 0. */
export function readThreshold(text: string): number {
  const value = Number(text);
  return Number.isFinite(value) && value > 0 ? value : 0;
}
