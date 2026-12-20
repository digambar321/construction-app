export function summarizePurchases(purchases: Array<{ total: number; status: string }>) {
  const total = purchases.reduce((sum, purchase) => sum + Number(purchase.total || 0), 0);
  const pending = purchases
    .filter((purchase) => purchase.status === 'pending')
    .reduce((sum, purchase) => sum + Number(purchase.total || 0), 0);

  return {
    total,
    pending,
  };
}
