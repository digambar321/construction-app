import { Router } from 'express';
import { company } from '../demoData.js';

const router = Router();

router.get('/', async (_req, res) => {
  res.json(company);
});

export default router;
