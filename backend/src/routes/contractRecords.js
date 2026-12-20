import { Router } from 'express';
import ContractRecord from '../models/ContractRecord.js';

const router = Router();

router.get('/', async (req, res) => {
  const records = await ContractRecord.find({ companyId: req.query.companyId || 'company-build-vihar' }).sort({ createdAt: -1 });
  res.json(records);
});

router.post('/', async (req, res) => {
  const record = await ContractRecord.create({
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
    approvalHistory: req.body.approvalHistory || [{ actor: 'system', action: 'Created', note: 'Contract drafted' }],
    signers: req.body.signers || [{ name: 'Client', email: 'client@example.com', status: 'PENDING' }],
    paymentSchedule: req.body.paymentSchedule || [
      { label: 'Advance Payment', dueDate: new Date(), amount: 250000, status: 'PENDING' },
      { label: 'Final Payment', dueDate: new Date(Date.now() + 30 * 86400000), amount: 500000, status: 'PENDING' },
    ],
    invoice: req.body.invoice || {
      invoiceNumber: 'INV-BV-001',
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 10 * 86400000),
      total: 750000,
      balance: 750000,
      status: 'DRAFT',
    },
  });
  res.status(201).json(record);
});

router.put('/:id', async (req, res) => {
  const record = await ContractRecord.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(record);
});

router.post('/:id/approve', async (req, res) => {
  const { note = 'Approved by admin' } = req.body || {};
  const record = await ContractRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ message: 'Contract not found' });

  record.status = 'APPROVED';
  record.approvalHistory.push({ actor: 'admin', action: 'APPROVED', note });
  await record.save();
  res.json(record);
});

router.post('/:id/sign', async (req, res) => {
  const { signerName = 'Client', email = 'client@example.com' } = req.body || {};
  const record = await ContractRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ message: 'Contract not found' });

  const signer = record.signers.find((entry) => entry.email === email || entry.name === signerName);
  if (signer) {
    signer.status = 'SIGNED';
    signer.signedAt = new Date();
  } else {
    record.signers.push({ name: signerName, email, status: 'SIGNED', signedAt: new Date() });
  }

  if (record.signers.every((entry) => entry.status === 'SIGNED')) {
    record.status = 'SIGNED';
  }

  record.approvalHistory.push({ actor: signerName, action: 'SIGNED', note: 'Agreement signed' });
  await record.save();
  res.json(record);
});

router.post('/:id/remind', async (req, res) => {
  const { email = 'client@example.com', note = 'Please review and sign the contract.' } = req.body || {};
  const record = await ContractRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ message: 'Contract not found' });

  record.approvalHistory.push({
    actor: 'system',
    action: 'REMINDER_SENT',
    note: `${note} Email sent to ${email}`,
    createdAt: new Date(),
  });
  await record.save();

  res.json({
    success: true,
    message: `Signature reminder sent to ${email}`,
    record,
  });
});

router.delete('/:id', async (req, res) => {
  await ContractRecord.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
