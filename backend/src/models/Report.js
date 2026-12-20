import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, default: '' },
    type: { type: String, default: 'Project Summary' },
    title: { type: String, required: true },
    generatedBy: { type: String, default: '' },
    url: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Report || mongoose.model('Report', reportSchema);
