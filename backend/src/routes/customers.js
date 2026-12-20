import { Router } from 'express';
import Customer from '../models/Customer.js';

const router = Router();

router.get('/', async (req, res) => {
  const customers = await Customer.find({ companyId: req.query.companyId || 'company-build-vihar' }).sort({ createdAt: -1 });
  res.json(customers);
});

router.post('/', async (req, res) => {
  const customer = await Customer.create({ ...req.body, companyId: req.body.companyId || 'company-build-vihar' });
  res.status(201).json(customer);
});

router.put('/:id', async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(customer);
});

router.delete('/:id', async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
