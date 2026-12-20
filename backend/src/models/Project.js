import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    name: { type: String, required: true },
    customerId: { type: String, default: '' },
    contractorIds: { type: [String], default: [] },
    location: { type: String, default: '' },
    site: { type: String, default: '' },
    siteAddress: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'],
      default: 'PLANNING',
    },
    progress: { type: Number, default: 0 },
    contractValue: { type: Number, default: 0 },
    received: { type: Number, default: 0 },
    expenses: { type: Number, default: 0 },
    description: { type: String, default: '' },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model('Project', projectSchema);
