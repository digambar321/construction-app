export function buildSmsMessage({
  customerName,
  storeName,
  billNumber,
  billDate,
  totalAmount,
  paidAmount,
  balanceAmount,
}: {
  customerName: string;
  storeName: string;
  billNumber: string;
  billDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
}): string {
  return `Dear ${customerName},\n\nThank you for shopping at ${storeName}.\n\nBill No: ${billNumber}\nDate: ${billDate}\nTotal Amount: ₹${totalAmount}\nPaid: ₹${paidAmount}\nBalance: ₹${balanceAmount}\n\nThank you!`;
}

export function buildWhatsAppMessage({
  customerName,
  storeName,
  billNumber,
  totalAmount,
  paidAmount,
  balanceAmount,
}: {
  customerName: string;
  storeName: string;
  billNumber: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
}): string {
  return `Hello ${customerName} 👋\n\nThank you for visiting ${storeName}.\n\nYour medicine bill is ready.\n\nInvoice: ${billNumber}\nTotal: ₹${totalAmount}\nPaid: ₹${paidAmount}\nBalance: ₹${balanceAmount}\n\nPlease find your bill attached.\n\nThank you for your support!`;
}
