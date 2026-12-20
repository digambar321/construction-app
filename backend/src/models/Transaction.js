import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, required: true },
    type: { type: String, enum: ['IN', 'OUT'], required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, default: 'Cash' },
    reference: { type: String, default: '' },
    description: { type: String, default: '' },
    date: { type: Date, default: Date.now },
    attachment: { type: String, default: '' },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
