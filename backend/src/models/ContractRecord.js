import mongoose from 'mongoose';

const signerSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    status: { type: String, enum: ['PENDING', 'SIGNED'], default: 'PENDING' },
    signedAt: { type: Date, default: null },
  },
  { _id: true }
);

const paymentSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    dueDate: { type: Date, default: Date.now },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['PENDING', 'PAID', 'OVERDUE'], default: 'PENDING' },
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, default: '' },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, default: Date.now },
    total: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    status: { type: String, enum: ['DRAFT', 'ISSUED', 'PAID'], default: 'DRAFT' },
  },
  { _id: true }
);

const approvalHistorySchema = new mongoose.Schema(
  {
    actor: { type: String, default: 'system' },
    action: { type: String, required: true },
    note: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const contractRecordSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    templateId: { type: String, required: true },
    templateName: { type: String, required: true },
    agreementType: { type: String, default: 'Project Agreement' },
    constructionType: { type: String, default: 'Labour Only' },
    status: {
      type: String,
      enum: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SIGNED', 'REJECTED'],
      default: 'DRAFT',
    },
    contractData: { type: mongoose.Schema.Types.Mixed, default: {} },
    approvalHistory: [approvalHistorySchema],
    signers: [signerSchema],
    paymentSchedule: [paymentSchema],
    invoice: invoiceSchema,
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

export default mongoose.models.ContractRecord || mongoose.model('ContractRecord', contractRecordSchema);
