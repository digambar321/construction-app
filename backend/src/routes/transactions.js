import { Router } from 'express';
import Transaction from '../models/Transaction.js';

const router = Router();

router.get('/', async (req, res) => {
  const filter = { companyId: req.query.companyId || 'company-build-vihar' };
  if (req.query.projectId) filter.projectId = req.query.projectId;
  const txns = await Transaction.find(filter).sort({ date: -1 });
  res.json(txns);
});

router.post('/', async (req, res) => {
  const txn = await Transaction.create({ ...req.body, companyId: req.body.companyId || 'company-build-vihar' });
  res.status(201).json(txn);
});

router.put('/:id', async (req, res) => {
  const txn = await Transaction.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(txn);
});

router.delete('/:id', async (req, res) => {
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
