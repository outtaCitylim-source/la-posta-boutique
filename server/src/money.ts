// Integer-cents money + Texas tax (to third decimal, round to cents).
export function taxCents(taxableCents: number, ratePct: number): number {
  const raw = (taxableCents * ratePct) / 100; // in cents, may have fractions
  const toThird = Math.round(raw * 10) / 10; // third decimal of dollars = tenth-cent
  return Math.round(toThird);
}
export function saleTotal(subtotalCents: number, discountCents: number, ratePct: number) {
  const taxable = Math.max(0, subtotalCents - discountCents);
  const tax = taxCents(taxable, ratePct);
  return { taxableCents: taxable, taxCents: tax, totalCents: taxable + tax };
}
export function changeDue(tenderedCents: number, totalCents: number): number {
  if (tenderedCents < totalCents) throw new Error("INSUFFICIENT_TENDER");
  return tenderedCents - totalCents;
}
