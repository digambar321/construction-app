import { Router } from 'express';
import Project from '../models/Project.js';

const router = Router();

router.get('/', async (req, res) => {
  const companyId = req.query.companyId || 'company-build-vihar';
  const projects = await Project.find({ companyId }).sort({ createdAt: -1 });
  res.json(projects);
});

router.post('/', async (req, res) => {
  const payload = {
    ...req.body,
    companyId: req.body.companyId || 'company-build-vihar',
  };

  const project = await Project.create(payload);
  res.status(201).json(project);
});

router.put('/:id', async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  return res.json(project);
});

router.delete('/:id', async (req, res) => {
  await Project.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
