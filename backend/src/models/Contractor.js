import mongoose from 'mongoose';

const contractorSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, required: true },
    name: { type: String, required: true },
    companyName: { type: String, default: '' },
    mobile: { type: String, default: '' },
    email: { type: String, default: '' },
    workType: { type: String, default: '' },
    scope: { type: String, default: '' },
    contractAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    status: { type: String, default: 'ACTIVE' },
  },
  { timestamps: true }
);

export default mongoose.models.Contractor || mongoose.model('Contractor', contractorSchema);
