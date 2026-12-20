import { Router } from 'express';
import AgreementTemplate from '../models/AgreementTemplate.js';

const router = Router();

router.get('/', async (req, res) => {
  const templates = await AgreementTemplate.find({ companyId: req.query.companyId || 'company-build-vihar' }).sort({ createdAt: -1 });
  res.json(templates);
});

router.post('/', async (req, res) => {
  const template = await AgreementTemplate.create({
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
  });
  res.status(201).json(template);
});

router.put('/:id', async (req, res) => {
  const template = await AgreementTemplate.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(template);
});

router.delete('/:id', async (req, res) => {
  await AgreementTemplate.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
