import { Router } from 'express';
import Contractor from '../models/Contractor.js';

const router = Router();

router.get('/', async (req, res) => {
  const companyId = req.query.companyId || 'company-build-vihar';
  const projectId = req.query.projectId;

  const filter = { companyId };
  if (projectId) filter.projectId = projectId;

  const contractors = await Contractor.find(filter).sort({ createdAt: -1 });
  res.json(contractors);
});

router.post('/', async (req, res) => {
  const contractor = await Contractor.create({
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
    balance: (Number(req.body.contractAmount || 0) - Number(req.body.paidAmount || 0)),
  });
  res.status(201).json(contractor);
});

router.put('/:id', async (req, res) => {
  const updated = await Contractor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  await Contractor.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
