import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, default: '' },
    progressId: { type: String, default: '' },
    type: { type: String, default: 'Progress' },
    s3Key: { type: String, required: true },
    fileUrl: { type: String, required: true },
    mimeType: { type: String, default: 'application/octet-stream' },
    size: { type: Number, default: 0 },
    uploadedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.Attachment || mongoose.model('Attachment', attachmentSchema);
