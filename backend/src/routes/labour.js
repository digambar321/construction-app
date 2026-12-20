import { Router } from 'express';
import Labour from '../models/Labour.js';

const router = Router();

router.get('/', async (req, res) => {
  const companyId = req.query.companyId || 'company-build-vihar';
  const projectId = req.query.projectId;
  const filter = { companyId };
  if (projectId) filter.projectId = projectId;

  const labour = await Labour.find(filter).sort({ createdAt: -1 });
  res.json(labour);
});

router.post('/', async (req, res) => {
  const item = await Labour.create({
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
  });
  res.status(201).json(item);
});

router.put('/:id', async (req, res) => {
  const item = await Labour.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  await Labour.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
