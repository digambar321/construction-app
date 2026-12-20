import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, required: true },
    required: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    section: { type: String, default: 'basic' },
  },
  { _id: true }
);

const agreementTemplateSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    name: { type: String, required: true },
    agreementType: { type: String, enum: ['Project Agreement', 'Contractor Agreement'], required: true },
    constructionType: { type: String, required: true },
    fields: [fieldSchema],
    status: { type: String, default: 'ACTIVE' },
  },
  { timestamps: true }
);

export default mongoose.models.AgreementTemplate || mongoose.model('AgreementTemplate', agreementTemplateSchema);
