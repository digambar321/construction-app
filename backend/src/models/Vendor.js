import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true },
    projectId: { type: String, default: '' },
    name: { type: String, required: true },
    companyName: { type: String, default: '' },
    mobile: { type: String, default: '' },
    email: { type: String, default: '' },
    gst: { type: String, default: '' },
    address: { type: String, default: '' },
    category: { type: String, default: 'General' },
    suppliedMaterials: { type: [String], default: [] },
    status: { type: String, default: 'ACTIVE' },
  },
  { timestamps: true }
);

export default mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema);
