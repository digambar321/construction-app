export const company = {
  name: 'RBA Construction Pvt. Ltd.',
  address: 'Plot 24, MIDC Industrial Area, Pune',
  email: 'hello@rba.in',
  phone: '+91 98765 43210',
};

export const users = [
  { id: 'U-001', name: 'Amit Sharma', email: 'amit@rba.in', role: 'Admin', department: 'Operations' },
  { id: 'U-002', name: 'Priya Nair', email: 'priya@rba.in', role: 'Project Manager', department: 'Construction' },
  { id: 'U-003', name: 'Karan Mehta', email: 'karan@rba.in', role: 'Site Engineer', department: 'Site' },
  { id: 'U-004', name: 'Rohit Verma', email: 'rohit@rba.in', role: 'Finance', department: 'Accounts' },
  { id: 'U-005', name: 'Neha Joshi', email: 'neha@rba.in', role: 'Client Manager', department: 'Client Relations' },
];

export const clients = [
  { id: 'C-001', name: 'Urban Crest Developers', contact: 'Vikram Shah', phone: '+91 90000 10001', email: 'vikram@urbancrest.com', status: 'Active' },
  { id: 'C-002', name: 'Green Valley Residency', contact: 'Sonal Rao', phone: '+91 90000 10002', email: 'sonal@greenvalley.in', status: 'Active' },
  { id: 'C-003', name: 'Sunline Infra', contact: 'Ramesh Kulkarni', phone: '+91 90000 10003', email: 'ramesh@sunlineinfra.in', status: 'Pending' },
];

export const projects = [
  {
    id: 'P-1001',
    name: 'Green Valley Residency Tower A',
    client: 'Green Valley Residency',
    location: 'Baner, Pune',
    status: 'In Progress',
    progress: 72,
    contractValue: 42000000,
    startDate: '2025-02-01',
    dueDate: '2026-11-30',
    manager: 'Priya Nair',
  },
  {
    id: 'P-1002',
    name: 'Urban Crest Commercial Plaza',
    client: 'Urban Crest Developers',
    location: 'Kharadi, Pune',
    status: 'Planning',
    progress: 28,
    contractValue: 68000000,
    startDate: '2026-04-15',
    dueDate: '2027-03-31',
    manager: 'Priya Nair',
  },
  {
    id: 'P-1003',
    name: 'Sunline Warehouse Project',
    client: 'Sunline Infra',
    location: 'Chakan, Pune',
    status: 'Delayed',
    progress: 46,
    contractValue: 25000000,
    startDate: '2025-10-01',
    dueDate: '2026-08-15',
    manager: 'Karan Mehta',
  },
];

export const agreements = [
  {
    id: 'A-201',
    title: 'Construction Agreement - Tower A',
    project: 'Green Valley Residency Tower A',
    agreementNumber: 'GVR-TA-2025-021',
    status: 'Active',
    contractValue: 42000000,
    clientSigned: true,
    contractorSigned: true,
    date: '2025-02-10',
  },
  {
    id: 'A-202',
    title: 'Commercial Plaza Agreement',
    project: 'Urban Crest Commercial Plaza',
    agreementNumber: 'UCD-CP-2026-118',
    status: 'Draft',
    contractValue: 68000000,
    clientSigned: false,
    contractorSigned: true,
    date: '2026-05-10',
  },
];

export const documents = [
  { id: 'D-001', name: 'Tower-A-Layout.pdf', category: 'Drawing', project: 'Green Valley Residency Tower A', uploadedBy: 'Karan Mehta', date: '2026-07-05' },
  { id: 'D-002', name: 'Agreement_Execution.pdf', category: 'Agreement', project: 'Green Valley Residency Tower A', uploadedBy: 'Amit Sharma', date: '2025-02-12' },
  { id: 'D-003', name: 'Invoice-July-2026.pdf', category: 'Invoice', project: 'Green Valley Residency Tower A', uploadedBy: 'Rohit Verma', date: '2026-07-18' },
  { id: 'D-004', name: 'Site-Progress-Image-01.jpg', category: 'Photo', project: 'Green Valley Residency Tower A', uploadedBy: 'Neha Joshi', date: '2026-08-01' },
];

export const tasks = [
  { id: 'T-001', title: 'Structural slab pouring', project: 'Green Valley Residency Tower A', priority: 'High', status: 'In Progress', progress: 72, assignee: 'Karan Mehta', dueDate: '2026-08-18' },
  { id: 'T-002', title: 'Electrical conduit layout', project: 'Green Valley Residency Tower A', priority: 'Medium', status: 'To Do', progress: 20, assignee: 'Amit Sharma', dueDate: '2026-08-22' },
  { id: 'T-003', title: 'Safety inspection check', project: 'Green Valley Residency Tower A', priority: 'Urgent', status: 'On Hold', progress: 50, assignee: 'Priya Nair', dueDate: '2026-08-15' },
  { id: 'T-004', title: 'Facade material approval', project: 'Urban Crest Commercial Plaza', priority: 'Medium', status: 'Review', progress: 65, assignee: 'Neha Joshi', dueDate: '2026-09-02' },
];

export const progressEntries = [
  { id: 'PGR-001', date: '2026-08-10', progress: 68, labour: 88, notes: 'Concrete finishing in progress. Temporary safety barrier installed.', status: 'On Track' },
  { id: 'PGR-002', date: '2026-08-07', progress: 63, labour: 82, notes: 'Plumbing pipeline work progressed as scheduled.', status: 'On Track' },
  { id: 'PGR-003', date: '2026-08-01', progress: 58, labour: 75, notes: 'Rain interruption caused minor delay to slab work.', status: 'Delayed' },
];

export const expenses = [
  { id: 'E-001', category: 'Cement', amount: 420000, project: 'Green Valley Residency Tower A', vendor: 'BuildMart', date: '2026-08-08', status: 'Approved' },
  { id: 'E-002', category: 'Labour', amount: 1120000, project: 'Green Valley Residency Tower A', vendor: 'RBA Site Crew', date: '2026-08-12', status: 'Pending' },
  { id: 'E-003', category: 'Steel', amount: 860000, project: 'Urban Crest Commercial Plaza', vendor: 'Steelcore', date: '2026-08-05', status: 'Approved' },
  { id: 'E-004', category: 'Electrical', amount: 630000, project: 'Green Valley Residency Tower A', vendor: 'VoltWorks', date: '2026-08-03', status: 'Approved' },
];

export const notifications = [
  { id: 'N-001', title: 'Payment due for Tower A', description: 'Invoice #INV-145 is due in 3 days.', type: 'Payment', time: '2 hours ago' },
  { id: 'N-002', title: 'Site safety inspection', description: 'Inspection scheduled for 2026-08-18.', type: 'Alert', time: '5 hours ago' },
  { id: 'N-003', title: 'Document uploaded', description: 'New drawing was uploaded for Urban Crest Plaza.', type: 'Document', time: 'Yesterday' },
  { id: 'N-004', title: 'Task overdue', description: 'Facade material approval is pending action.', type: 'Task', time: 'Yesterday' },
];

export const dashboardStats = [
  { title: 'Active Projects', value: 12, change: '+2 this month', color: '#1677ff' },
  { title: 'Project Value', value: '₹38.5Cr', change: '+₹3.2Cr', color: '#52c41a' },
  { title: 'Tasks Due', value: 34, change: '6 urgent', color: '#fa8c16' },
  { title: 'Pending Agreements', value: 7, change: '2 awaiting signature', color: '#eb2f96' },
];
