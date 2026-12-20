import { describe, expect, it } from 'vitest';
import { calculateInvoiceTotals } from './billingService';

describe('billingService', () => {
  it('calculates subtotal, tax, discount and final payable amount', () => {
    const totals = calculateInvoiceTotals([
      { quantity: 2, mrp: 120, discount: 5, gst: 5 },
      { quantity: 1, mrp: 150, discount: 0, gst: 12 },
    ]);

    expect(totals.subtotal).toBe(390);
    expect(totals.discountAmount).toBe(12);
    expect(totals.gstAmount).toBe(29.4);
    expect(totals.total).toBe(407.4);
  });
});
