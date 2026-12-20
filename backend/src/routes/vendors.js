import { Router } from 'express';
import Vendor from '../models/Vendor.js';

const router = Router();

router.get('/', async (req, res) => {
  const vendors = await Vendor.find({ companyId: req.query.companyId || 'company-build-vihar' }).sort({ createdAt: -1 });
  res.json(vendors);
});

router.post('/', async (req, res) => {
  const vendor = await Vendor.create({ ...req.body, companyId: req.body.companyId || 'company-build-vihar' });
  res.status(201).json(vendor);
});

router.put('/:id', async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(vendor);
});

router.delete('/:id', async (req, res) => {
  await Vendor.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
