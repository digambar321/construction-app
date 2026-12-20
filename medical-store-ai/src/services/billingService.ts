import { InvoiceLine } from '../types';

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateInvoiceTotals(items: InvoiceLine[]) {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.quantity * item.mrp, 0),
  );

  const discountAmount = roundCurrency(
    items.reduce((sum, item) => sum + (item.quantity * item.mrp * item.discount) / 100, 0),
  );

  const taxableAmount = roundCurrency(subtotal - discountAmount);
  const gstAmount = roundCurrency(
    items.reduce((sum, item) => {
      const itemGross = item.quantity * item.mrp;
      const itemDiscount = (itemGross * item.discount) / 100;
      const itemTaxable = itemGross - itemDiscount;
      return sum + (itemTaxable * item.gst) / 100;
    }, 0),
  );

  const total = roundCurrency(taxableAmount + gstAmount);

  return {
    subtotal,
    discountAmount,
    gstAmount,
    taxableAmount,
    total,
  };
}
