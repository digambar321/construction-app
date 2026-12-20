import mongoose from 'mongoose';

const labourSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, required: true },
    workerName: { type: String, required: true },
    mobile: { type: String, default: '' },
    labourType: { type: String, default: 'Skilled' },
    dailyRate: { type: Number, default: 0 },
    status: { type: String, default: 'ACTIVE' },
    attendance: { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.Labour || mongoose.model('Labour', labourSchema);
