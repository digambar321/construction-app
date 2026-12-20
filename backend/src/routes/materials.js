import { Router } from 'express';
import Material from '../models/Material.js';

const router = Router();

router.get('/', async (req, res) => {
  const companyId = req.query.companyId || 'company-build-vihar';
  const projectId = req.query.projectId;
  const filter = { companyId };
  if (projectId) filter.projectId = projectId;

  const materials = await Material.find(filter).sort({ createdAt: -1 });
  res.json(materials);
});

router.post('/', async (req, res) => {
  const item = await Material.create({
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
    currentQty: Number(req.body.currentQty || 0),
    stockValue: Number(req.body.stockValue || 0),
  });
  res.status(201).json(item);
});

router.put('/:id', async (req, res) => {
  const item = await Material.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  await Material.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
