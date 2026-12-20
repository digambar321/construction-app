export function getPrescriptionReview() {
  return [
    {
      id: 'rx-101',
      customerName: 'Rohan Kulkarni',
      status: 'pending',
      notes: 'Antibiotic review required before dispensing. Pharmacist approval remains mandatory.',
    },
    {
      id: 'rx-102',
      customerName: 'Asha Verma',
      status: 'approved',
      notes: 'Prescription verified and stored with consent notes.',
    },
  ];
}
