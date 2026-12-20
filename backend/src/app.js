import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import contractorRoutes from './routes/contractors.js';
import labourRoutes from './routes/labour.js';
import materialRoutes from './routes/materials.js';
import agreementTemplateRoutes from './routes/agreementTemplates.js';
import contractRecordRoutes from './routes/contractRecords.js';
import s3Routes from './routes/s3.js';
import customerRoutes from './routes/customers.js';
import vendorRoutes from './routes/vendors.js';
import transactionRoutes from './routes/transactions.js';
import reportRoutes from './routes/reports.js';
import companyRoutes from './routes/company.js';
import taskRoutes from './routes/tasks.js';

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/contractors', contractorRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/labour', labourRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/agreement-templates', agreementTemplateRoutes);
app.use('/api/contract-records', contractRecordRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/s3', s3Routes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Build Vihar API' });
});

app.get('/', (_req, res) => {
  res.json({ message: 'Build Vihar backend is running' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
