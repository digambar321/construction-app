import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, required: true },
    name: { type: String, required: true },
    category: { type: String, default: 'General' },
    unit: { type: String, default: 'Qty' },
    openingQty: { type: Number, default: 0 },
    purchasedQty: { type: Number, default: 0 },
    consumedQty: { type: Number, default: 0 },
    returnedQty: { type: Number, default: 0 },
    currentQty: { type: Number, default: 0 },
    averageRate: { type: Number, default: 0 },
    stockValue: { type: Number, default: 0 },
    minimumStock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Material || mongoose.model('Material', materialSchema);
