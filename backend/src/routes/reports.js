import { Router } from 'express';
import PDFDocument from 'pdfkit';
import AgreementTemplate from '../models/AgreementTemplate.js';
import Report from '../models/Report.js';

const router = Router();

router.get('/project-summary', async (req, res) => {
  const { projectId = 'demo-project', title = 'Project Summary Report' } = req.query;

  const doc = new PDFDocument({ margin: 50 });
  const filename = `${projectId}-summary.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  doc.fontSize(20).text('Build Vihar - Project Summary', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Project ID: ${projectId}`);
  doc.text(`Report Title: ${title}`);
  doc.text(`Generated At: ${new Date().toISOString()}`);
  doc.text('---');
  doc.text('This is a PDF report generation placeholder for the construction project summary.');
  doc.end();
  doc.pipe(res);

  await Report.create({
    companyId: 'company-build-vihar',
    projectId,
    type: 'Project Summary',
    title,
    generatedBy: 'system',
    url: `/reports/project-summary?projectId=${projectId}`,
  });
});

router.post('/agreement-contract', async (req, res) => {
  const { templateId, values = {}, templateName = 'Construction Agreement', companyId = 'company-build-vihar' } = req.body || {};

  if (!templateId) {
    return res.status(400).json({ message: 'templateId is required' });
  }

  const template = await AgreementTemplate.findById(templateId);

  if (!template) {
    return res.status(404).json({ message: 'Agreement template not found' });
  }

  const filename = `${(template.name || templateName).toLowerCase().replace(/\s+/g, '-')}.pdf`;
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const sortedFields = [...(template.fields || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  doc.fontSize(22).text(template.name || templateName, { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Agreement Type: ${template.agreementType || 'Project Agreement'}`);
  doc.text(`Construction Type: ${template.constructionType || 'Labour Only'}`);
  doc.text(`Generated At: ${new Date().toLocaleString()}`);
  doc.moveDown();

  doc.fontSize(14).text('Contract Details', { underline: true });
  doc.moveDown(0.5);

  sortedFields.forEach((field) => {
    const fieldValue = values[field.key] ?? `Sample ${field.label}`;
    const valueText = Array.isArray(fieldValue) ? fieldValue.join(', ') : String(fieldValue);

    doc.fontSize(11).text(`${field.label}: ${valueText}`, { lineGap: 4 });
    doc.moveDown(0.3);
  });

  doc.moveDown();
  doc.fontSize(12).text('This document is generated from the selected agreement template and is intended for print or digital signing.');
  doc.end();
  doc.pipe(res);

  await Report.create({
    companyId,
    projectId: values.projectId || 'agreement-template',
    type: 'Agreement Contract',
    title: template.name || templateName,
    generatedBy: 'system',
    url: `/reports/agreement-contract`,
  });
});

router.post('/invoice', async (req, res) => {
  const {
    invoiceNumber = 'INV-BV-001',
    issueDate = new Date(),
    dueDate = new Date(Date.now() + 15 * 86400000),
    total = 750000,
    balance = 750000,
    companyName = 'Build Vihar Construction',
    clientName = 'Client Name',
    projectName = 'Project Alpha',
  } = req.body || {};

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const filename = `${String(invoiceNumber).toLowerCase().replace(/\s+/g, '-')}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  doc.fillColor('#0d2d62').fontSize(24).text('BUILD VIHAR', { align: 'left' });
  doc.fillColor('#333').fontSize(10).text('Construction Management & Contracting Services');
  doc.moveDown();
  doc.fontSize(18).fillColor('#111').text('Tax Invoice', { align: 'right' });
  doc.fontSize(11).text(`Invoice #: ${invoiceNumber}`);
  doc.text(`Issue Date: ${new Date(issueDate).toLocaleDateString()}`);
  doc.text(`Due Date: ${new Date(dueDate).toLocaleDateString()}`);
  doc.moveDown();

  doc.fontSize(12).text(`Client: ${clientName}`);
  doc.text(`Project: ${projectName}`);
  doc.moveDown();

  doc.roundedRect(45, 180, 510, 120, 8).fillAndStroke('#f5f7ff', '#d9e2f3');
  doc.fillColor('#111').fontSize(12).text('Invoice Summary', 60, 200);
  doc.fillColor('#111').text(`Total Amount: ₹${Number(total).toLocaleString()}`, 60, 225);
  doc.text(`Outstanding Balance: ₹${Number(balance).toLocaleString()}`, 60, 245);
  doc.text(`Status: Issued`, 60, 265);

  doc.fillColor('#111').fontSize(12).text('Payment Terms', 60, 330);
  doc.fontSize(10).text('1. Payment due within 15 days from invoice date.', 60, 350);
  doc.text('2. Please keep a copy of this invoice for verification and records.', 60, 365);
  doc.text('3. Contact finance@buildvihar.in for invoice support.', 60, 380);

  doc.moveDown(5);
  doc.fontSize(11).text('Authorized Signature: ______________________', 60, 470);
  doc.text('Build Vihar Construction Pvt. Ltd.', 60, 490);

  doc.end();
  doc.pipe(res);

  await Report.create({
    companyId: 'company-build-vihar',
    projectId: projectName,
    type: 'Invoice PDF',
    title: invoiceNumber,
    generatedBy: 'system',
    url: `/reports/invoice`,
  });
});

router.get('/', async (req, res) => {
  const records = await Report.find({ companyId: req.query.companyId || 'company-build-vihar' }).sort({ createdAt: -1 });
  res.json(records);
});

export default router;
