import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    name: { type: String, required: true },
    companyName: { type: String, default: '' },
    mobile: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    gst: { type: String, default: '' },
    pan: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, default: 'ACTIVE' },
  },
  { timestamps: true }
);

export default mongoose.models.Customer || mongoose.model('Customer', customerSchema);
