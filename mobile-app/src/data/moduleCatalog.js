import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'build_vihar_mobile_modules_v1';
const status = (options = ['PLANNING', 'IN_PROGRESS', 'COMPLETED']) => ({
  key: 'status',
  label: 'Status',
  type: 'status',
  options,
});

export const MODULE_CATEGORIES = ['All', 'Projects', 'Contracts', 'People & Supply', 'Admin'];

export const MODULES = [
  {
    id: 'projects', title: 'Project Management', category: 'Projects', icon: 'business-outline',
    description: 'Project register, budgets and progress.', titleField: 'name', summaryFields: ['location', 'manager'],
    fields: [
      { key: 'name', label: 'Project name', required: true }, { key: 'location', label: 'Location' },
      { key: 'manager', label: 'Project manager' }, { key: 'contractValue', label: 'Contract value', type: 'number' },
      { key: 'progress', label: 'Progress (%)', type: 'number' }, status(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED']),
    ],
  },
  {
    id: 'project-details', title: 'Project Details', category: 'Projects', icon: 'information-circle-outline',
    description: 'Site updates, milestones and project notes.', titleField: 'milestone', summaryFields: ['project', 'owner'],
    fields: [
      { key: 'milestone', label: 'Milestone or update', required: true }, { key: 'project', label: 'Project' },
      { key: 'owner', label: 'Owner' }, { key: 'dueDate', label: 'Due date' }, status(),
    ],
  },
  {
    id: 'tasks', title: 'Tasks', category: 'Projects', icon: 'checkbox-outline',
    description: 'Assignments, due dates and task progress.', titleField: 'title', summaryFields: ['project', 'assignedTo'],
    fields: [
      { key: 'title', label: 'Task', required: true }, { key: 'project', label: 'Project' },
      { key: 'assignedTo', label: 'Assigned to' }, { key: 'dueDate', label: 'Due date' },
      status(['TODO', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED']),
    ],
  },
  {
    id: 'reports', title: 'Reports', category: 'Projects', icon: 'bar-chart-outline',
    description: 'Saved progress, cost and site reports.', titleField: 'title', summaryFields: ['reportType', 'period'],
    fields: [
      { key: 'title', label: 'Report title', required: true }, { key: 'reportType', label: 'Report type' },
      { key: 'period', label: 'Reporting period' }, { key: 'preparedBy', label: 'Prepared by' }, status(['READY', 'DRAFT']),
    ],
  },
  {
    id: 'agreements', title: 'Agreements', category: 'Contracts', icon: 'document-text-outline',
    description: 'Project agreements and signature status.', titleField: 'title', summaryFields: ['project', 'agreementNumber'],
    fields: [
      { key: 'title', label: 'Agreement title', required: true }, { key: 'project', label: 'Project' },
      { key: 'agreementNumber', label: 'Agreement number' }, { key: 'contractValue', label: 'Contract value', type: 'number' },
      status(['DRAFT', 'PENDING_SIGNATURE', 'SIGNED', 'EXPIRED']),
    ],
  },
  {
    id: 'agreement-builder', title: 'Agreement Builder', category: 'Contracts', icon: 'create-outline',
    description: 'Reusable agreement templates and clauses.', titleField: 'name', summaryFields: ['agreementType', 'updatedAt'],
    fields: [
      { key: 'name', label: 'Template name', required: true }, { key: 'agreementType', label: 'Agreement type' },
      { key: 'updatedAt', label: 'Last updated' }, status(['ACTIVE', 'DRAFT', 'ARCHIVED']),
    ],
  },
  {
    id: 'contract-lifecycle', title: 'Contract Lifecycle', category: 'Contracts', icon: 'git-branch-outline',
    description: 'Track review, approval, signing and closeout.', titleField: 'title', summaryFields: ['project', 'stage'],
    fields: [
      { key: 'title', label: 'Contract', required: true }, { key: 'project', label: 'Project' },
      { key: 'stage', label: 'Lifecycle stage' }, { key: 'owner', label: 'Owner' },
      status(['DRAFT', 'REVIEW', 'APPROVED', 'SIGNED', 'CLOSED']),
    ],
  },
  {
    id: 'approval-dashboard', title: 'Approval Dashboard', category: 'Contracts', icon: 'checkmark-done-outline',
    description: 'Review pending contracts and requests.', titleField: 'title', summaryFields: ['project', 'requestedBy'],
    fields: [
      { key: 'title', label: 'Approval request', required: true }, { key: 'project', label: 'Project' },
      { key: 'requestedBy', label: 'Requested by' }, { key: 'amount', label: 'Amount', type: 'number' },
      status(['PENDING', 'APPROVED', 'REJECTED']),
    ],
  },
  {
    id: 'clients', title: 'Clients', category: 'People & Supply', icon: 'people-outline',
    description: 'Client contacts and account status.', titleField: 'name', summaryFields: ['companyName', 'mobile'],
    fields: [
      { key: 'name', label: 'Client name', required: true }, { key: 'companyName', label: 'Company' },
      { key: 'mobile', label: 'Mobile' }, { key: 'email', label: 'Email' }, status(['ACTIVE', 'LEAD', 'INACTIVE']),
    ],
  },
  {
    id: 'customers-vendors', title: 'Customers & Vendors', category: 'People & Supply', icon: 'people-circle-outline',
    description: 'Customer and supplier contacts.', titleField: 'name', summaryFields: ['recordType', 'companyName'],
    fields: [
      { key: 'name', label: 'Contact name', required: true }, { key: 'recordType', label: 'Customer or vendor' },
      { key: 'companyName', label: 'Company' }, { key: 'mobile', label: 'Mobile' }, status(['ACTIVE', 'PENDING', 'INACTIVE']),
    ],
  },
  {
    id: 'contractors', title: 'Contractors', category: 'People & Supply', icon: 'construct-outline',
    description: 'Contractor scope, value and payments.', titleField: 'name', summaryFields: ['companyName', 'workType'],
    fields: [
      { key: 'name', label: 'Contractor name', required: true }, { key: 'companyName', label: 'Company' },
      { key: 'workType', label: 'Work type' }, { key: 'mobile', label: 'Mobile' },
      { key: 'contractAmount', label: 'Contract amount', type: 'number' }, status(['ACTIVE', 'PENDING', 'ON_HOLD']),
    ],
  },
  {
    id: 'labour', title: 'Labour Management', category: 'People & Supply', icon: 'walk-outline',
    description: 'Workforce, trade and daily rates.', titleField: 'workerName', summaryFields: ['project', 'labourType'],
    fields: [
      { key: 'workerName', label: 'Worker name', required: true }, { key: 'project', label: 'Project' },
      { key: 'labourType', label: 'Trade' }, { key: 'mobile', label: 'Mobile' },
      { key: 'dailyRate', label: 'Daily rate', type: 'number' }, status(['ACTIVE', 'ON_LEAVE', 'INACTIVE']),
    ],
  },
  {
    id: 'materials', title: 'Material Management', category: 'People & Supply', icon: 'cube-outline',
    description: 'Stock levels, units and reorder checks.', titleField: 'name', summaryFields: ['project', 'category'],
    fields: [
      { key: 'name', label: 'Material name', required: true }, { key: 'project', label: 'Project' },
      { key: 'category', label: 'Category' }, { key: 'unit', label: 'Unit' },
      { key: 'currentQty', label: 'Current quantity', type: 'number' }, { key: 'minimumStock', label: 'Minimum stock', type: 'number' },
      status(['IN_STOCK', 'LOW_STOCK', 'ORDERED']),
    ],
  },
  {
    id: 'documents', title: 'Upload Documents', category: 'Admin', icon: 'folder-open-outline',
    description: 'Project files and document register.', titleField: 'name', summaryFields: ['project', 'fileType'],
    fields: [
      { key: 'name', label: 'Document name', required: true }, { key: 'project', label: 'Project' },
      { key: 'fileType', label: 'File type' }, { key: 'uploadedBy', label: 'Uploaded by' },
      status(['AVAILABLE', 'PENDING_REVIEW', 'ARCHIVED']),
    ],
  },
  {
    id: 'transactions', title: 'Transactions', category: 'Admin', icon: 'card-outline',
    description: 'Project income, costs and payments.', titleField: 'description', summaryFields: ['project', 'transactionType'],
    fields: [
      { key: 'description', label: 'Transaction', required: true }, { key: 'project', label: 'Project' },
      { key: 'transactionType', label: 'Income or expense' }, { key: 'amount', label: 'Amount', type: 'number' },
      { key: 'date', label: 'Date' }, status(['RECORDED', 'PENDING', 'RECONCILED']),
    ],
  },
  {
    id: 'company', title: 'Company', category: 'Admin', icon: 'business-outline',
    description: 'Company profile and registration details.', titleField: 'name', summaryFields: ['city', 'gstin'],
    fields: [
      { key: 'name', label: 'Company name', required: true }, { key: 'city', label: 'City' },
      { key: 'gstin', label: 'GSTIN' }, { key: 'contactEmail', label: 'Contact email' }, status(['ACTIVE', 'INACTIVE']),
    ],
  },
  {
    id: 'users', title: 'Users', category: 'Admin', icon: 'person-circle-outline',
    description: 'Team access, roles and account status.', titleField: 'name', summaryFields: ['role', 'email'],
    fields: [
      { key: 'name', label: 'Name', required: true }, { key: 'role', label: 'Role' },
      { key: 'email', label: 'Email' }, { key: 'mobile', label: 'Mobile' }, status(['ACTIVE', 'INVITED', 'DISABLED']),
    ],
  },
];

export const INITIAL_MODULE_DATA = {
  projects: [
    { id: 'm-project-1', name: 'Skyline Residency', location: 'Bengaluru', manager: 'A. Sharma', contractValue: '24500000', progress: '68', status: 'IN_PROGRESS' },
    { id: 'm-project-2', name: 'Metro Tower', location: 'Hyderabad', manager: 'R. Mehta', contractValue: '18250000', progress: '24', status: 'PLANNING' },
  ],
  'project-details': [
    { id: 'detail-1', milestone: 'Foundation inspection', project: 'Skyline Residency', owner: 'Site Engineer', dueDate: '2026-07-12', status: 'IN_PROGRESS' },
    { id: 'detail-2', milestone: 'Utility layout approval', project: 'Metro Tower', owner: 'Project Manager', dueDate: '2026-07-18', status: 'PLANNING' },
  ],
  tasks: [
    { id: 'm-task-1', title: 'Foundation inspection', project: 'Skyline Residency', assignedTo: 'Site Engineer', dueDate: '2026-07-12', status: 'IN_PROGRESS' },
    { id: 'm-task-2', title: 'Confirm steel delivery', project: 'Skyline Residency', assignedTo: 'Procurement', dueDate: '2026-07-14', status: 'TODO' },
    { id: 'm-task-3', title: 'Boundary survey', project: 'Metro Tower', assignedTo: 'Survey Team', dueDate: '2026-07-18', status: 'TODO' },
  ],
  reports: [
    { id: 'report-1', title: 'Weekly site progress', reportType: 'Progress', period: 'Week 28', preparedBy: 'A. Sharma', status: 'READY' },
    { id: 'report-2', title: 'Material cost summary', reportType: 'Cost', period: 'June 2026', preparedBy: 'Finance', status: 'DRAFT' },
  ],
  agreements: [
    { id: 'agreement-1', title: 'Civil works agreement', project: 'Skyline Residency', agreementNumber: 'BV-AGR-024', contractValue: '8400000', status: 'PENDING_SIGNATURE' },
    { id: 'agreement-2', title: 'Electrical scope', project: 'Metro Tower', agreementNumber: 'BV-AGR-025', contractValue: '2150000', status: 'SIGNED' },
  ],
  'agreement-builder': [
    { id: 'template-1', name: 'Civil Works Standard', agreementType: 'Works', updatedAt: '2026-06-20', status: 'ACTIVE' },
    { id: 'template-2', name: 'Material Supply', agreementType: 'Supply', updatedAt: '2026-06-12', status: 'DRAFT' },
  ],
  'contract-lifecycle': [
    { id: 'contract-1', title: 'Civil works contract', project: 'Skyline Residency', stage: 'Client review', owner: 'Legal team', status: 'REVIEW' },
    { id: 'contract-2', title: 'Electrical contract', project: 'Metro Tower', stage: 'Execution', owner: 'Project Manager', status: 'SIGNED' },
  ],
  'approval-dashboard': [
    { id: 'approval-1', title: 'Steel purchase request', project: 'Skyline Residency', requestedBy: 'Procurement', amount: '485000', status: 'PENDING' },
    { id: 'approval-2', title: 'Electrical agreement', project: 'Metro Tower', requestedBy: 'R. Mehta', amount: '2150000', status: 'APPROVED' },
  ],
  clients: [
    { id: 'client-1', name: 'Priya Nair', companyName: 'Skyline Housing', mobile: '9876501234', email: 'priya@example.com', status: 'ACTIVE' },
    { id: 'client-2', name: 'Arjun Rao', companyName: 'Metro Properties', mobile: '9876505678', email: 'arjun@example.com', status: 'LEAD' },
  ],
  'customers-vendors': [
    { id: 'party-1', name: 'Skyline Housing', recordType: 'Customer', companyName: 'Skyline Group', mobile: '9876501234', status: 'ACTIVE' },
    { id: 'party-2', name: 'BuildMart Supplies', recordType: 'Vendor', companyName: 'BuildMart', mobile: '9876512345', status: 'ACTIVE' },
  ],
  contractors: [
    { id: 'contractor-1', name: 'Kumar Civil Works', companyName: 'Kumar Construction', workType: 'Civil', mobile: '9876522222', contractAmount: '8400000', status: 'ACTIVE' },
    { id: 'contractor-2', name: 'Bright Electricals', companyName: 'Bright Electrics', workType: 'Electrical', mobile: '9876533333', contractAmount: '2150000', status: 'PENDING' },
  ],
  labour: [
    { id: 'labour-1', workerName: 'Ramesh Kumar', project: 'Skyline Residency', labourType: 'Mason', mobile: '9876544444', dailyRate: '950', status: 'ACTIVE' },
    { id: 'labour-2', workerName: 'Suresh Patel', project: 'Metro Tower', labourType: 'Electrician', mobile: '9876555555', dailyRate: '1200', status: 'ON_LEAVE' },
  ],
  materials: [
    { id: 'material-1', name: 'OPC Cement', project: 'Skyline Residency', category: 'Cement', unit: 'Bag', currentQty: '420', minimumStock: '100', status: 'IN_STOCK' },
    { id: 'material-2', name: 'TMT Steel', project: 'Metro Tower', category: 'Steel', unit: 'Ton', currentQty: '12', minimumStock: '20', status: 'LOW_STOCK' },
  ],
  documents: [
    { id: 'document-1', name: 'Site safety plan', project: 'Skyline Residency', fileType: 'PDF', uploadedBy: 'A. Sharma', status: 'AVAILABLE' },
    { id: 'document-2', name: 'Electrical drawing Rev 2', project: 'Metro Tower', fileType: 'PDF', uploadedBy: 'R. Mehta', status: 'PENDING_REVIEW' },
  ],
  transactions: [
    { id: 'txn-1', description: 'Cement purchase', project: 'Skyline Residency', transactionType: 'Expense', amount: '168000', date: '2026-06-28', status: 'RECONCILED' },
    { id: 'txn-2', description: 'Client milestone payment', project: 'Metro Tower', transactionType: 'Income', amount: '750000', date: '2026-06-25', status: 'RECORDED' },
  ],
  company: [
    { id: 'company-1', name: 'ABC Construction Pvt. Ltd.', city: 'Bengaluru', gstin: '29AABCU1234F1Z5', contactEmail: 'office@abcconstruction.in', status: 'ACTIVE' },
  ],
  users: [
    { id: 'user-1', name: 'Admin User', role: 'Administrator', email: 'admin@buildvihar.com', mobile: '9876500000', status: 'ACTIVE' },
    { id: 'user-2', name: 'A. Sharma', role: 'Project Manager', email: 'a.sharma@example.com', mobile: '9876501111', status: 'ACTIVE' },
    { id: 'user-3', name: 'R. Mehta', role: 'Site Engineer', email: 'r.mehta@example.com', mobile: '9876502222', status: 'INVITED' },
  ],
};

function cloneInitialData() {
  return JSON.parse(JSON.stringify(INITIAL_MODULE_DATA));
}

export async function loadModuleData() {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return { ...cloneInitialData(), ...JSON.parse(saved) };
    } catch (error) {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  }

  const initialData = cloneInitialData();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
  return initialData;
}

export function saveModuleData(data) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}