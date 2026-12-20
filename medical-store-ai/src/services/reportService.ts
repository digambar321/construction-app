export function getAiSuggestions(medicines: Array<{ name: string; quantity: number; sellingPrice: number }>, sales: Array<{ total: number }>) {
  const lowStock = medicines.filter((item) => item.quantity < 25);
  const revenue = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);

  return [
    {
      id: 'low-stock',
      title: 'Replenishment alert',
      detail: lowStock.length > 0 ? `${lowStock.length} medicines need stock review.` : 'Inventory is within safe thresholds.',
    },
    {
      id: 'sales-summary',
      title: 'Monthly sales summary',
      detail: `Revenue is ₹${revenue.toLocaleString('en-IN')} this period.`,
    },
    {
      id: 'promo-queue',
      title: 'Customer reminder',
      detail: 'Draft refill reminders for customers with repeated purchases in the last 30 days.',
    },
  ];
}
