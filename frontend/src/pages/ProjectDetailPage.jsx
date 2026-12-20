import { useEffect, useMemo, useState } from 'react';
import { Card, Descriptions, Tabs, Table, Tag, Typography, Row, Col, Statistic, Progress, Form, Input, InputNumber, Button, Upload, Space, message, Select, Modal } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import api from '../api.js';

const { Title } = Typography;

const normalize = (value = '') => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '');

const resolveProjectCustomer = (project, customerList) => {
  if (!project) return null;

  const customerId = String(project.customerId || '');
  const directMatch = customerList.find((item) => String(item._id) === customerId);
  if (directMatch) return directMatch;

  const projectKey = normalize(project.name || project.site || project.location || '');

  return (
    customerList.find((item) => {
      const candidate = normalize(item.companyName || item.name || '');
      return candidate && (projectKey.includes(candidate) || candidate.includes(projectKey));
    }) || customerList[0] || null
  );
};

const resolveProjectContract = (project, contractList, customer) => {
  if (!project) return null;

  const projectName = project.name || '';
  const customerName = customer ? customer.companyName || customer.name || '' : '';

  return (
    contractList.find((record) => {
      const contractProject = record.contractData?.projectName || '';
      const clientName = record.contractData?.clientName || '';
      return (
        contractProject === projectName ||
        normalize(contractProject).includes(normalize(projectName)) ||
        normalize(projectName).includes(normalize(contractProject)) ||
        normalize(clientName).includes(normalize(customerName)) ||
        normalize(customerName).includes(normalize(clientName))
      );
    }) || contractList[0] || null
  );
};

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id || params.projectId;
  const [project, setProject] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projectContractors, setProjectContractors] = useState([]);
  const [projectVendors, setProjectVendors] = useState([]);
  const [projectMaterials, setProjectMaterials] = useState([]);
  const [projectLabour, setProjectLabour] = useState([]);
  const [allContractors, setAllContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [contractorModalOpen, setContractorModalOpen] = useState(false);
  const [labourModalOpen, setLabourModalOpen] = useState(false);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [taskForm] = Form.useForm();
  const [contractorForm] = Form.useForm();
  const [labourForm] = Form.useForm();
  const [vendorForm] = Form.useForm();
  const [materialForm] = Form.useForm();
  const [billingForm] = Form.useForm();
  const [uploadForm] = Form.useForm();

  const loadProjectData = async () => {
    if (!projectId) {
      setProject(null);
      setLoading(false);
      return;
    }

    try {
      const [projectsRes, customersRes, transactionsRes, contractsRes, taskRes, contractorsRes, vendorsRes, materialsRes, labourRes] = await Promise.all([
        api.get('/projects'),
        api.get('/customers'),
        api.get('/transactions'),
        api.get('/contract-records'),
        api.get(`/tasks?projectId=${projectId}`),
        api.get('/contractors'),
        api.get('/vendors'),
        api.get(`/materials?projectId=${projectId}`),
        api.get(`/labour?projectId=${projectId}`),
      ]);

      const projectList = projectsRes.data || [];
      const customerList = customersRes.data || [];
      const selected = projectList.find((item) => String(item._id) === String(projectId)) || projectList[0];
      const resolvedCustomer = resolveProjectCustomer(selected, customerList);
      const resolvedContract = resolveProjectContract(selected, contractsRes.data || [], resolvedCustomer);
      const projectContractorIds = Array.isArray(selected?.contractorIds) ? selected.contractorIds : [];
      const filteredContractors = (contractorsRes.data || []).filter((contractor) => {
        const projectMatch = String(contractor.projectId) === String(selected?._id) || projectContractorIds.includes(String(contractor._id));
        return projectMatch || (!selected && false);
      });
      const filteredVendors = (vendorsRes.data || []).filter((vendor) => String(vendor.projectId) === String(selected?._id));
      const filteredLabour = (labourRes.data || []).filter((entry) => String(entry.projectId) === String(selected?._id));

      setProject(selected);
      setCustomer(resolvedCustomer);
      setContracts(resolvedContract ? [resolvedContract] : []);
      setTasks(taskRes.data || []);
      setAllContractors(contractorsRes.data || []);
      setProjectContractors(filteredContractors);
      setProjectVendors(filteredVendors);
      setProjectMaterials(materialsRes.data || []);
      setProjectLabour(filteredLabour);

      const projectKeyParts = [selected?._id, selected?.customerId, selected?.name, selected?.site, selected?.location].map(normalize).filter(Boolean);
      setTransactions(
        (transactionsRes.data || []).filter((item) => {
          const values = [item.projectId, item.reference, item.description].map(normalize).filter(Boolean);
          return projectKeyParts.some((key) => values.includes(key)) || (selected && !item.projectId);
        })
      );
    } catch (error) {
      console.error('Project detail fetch failed', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadProjectData();
    }
  }, [projectId]);

  const projectExpenses = useMemo(() => transactions.filter((item) => item.type === 'OUT'), [transactions]);
  const totalSpent = projectExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const agreementValue = contracts[0]?.invoice?.total || project?.contractValue || 0;
  const remainingBudget = Number(project?.contractValue || 0) - totalSpent;

  const handleTaskSubmit = async (values) => {
    await api.post('/tasks', { ...values, projectId: project._id });
    message.success('Project task created');
    setTaskModalOpen(false);
    taskForm.resetFields();
    loadProjectData();
  };

  const handleContractorSubmit = async (values) => {
    const selectedIds = values.contractorIds || [];
    const updatedProject = await api.put(`/projects/${project._id}`, {
      ...project,
      contractorIds: selectedIds,
    });

    const attached = (allContractors || []).filter((contractor) => selectedIds.includes(String(contractor._id)));
    setProject(updatedProject.data);
    setProjectContractors(attached);
    setContractorModalOpen(false);
    contractorForm.resetFields();
    message.success('Contractors attached to project');
  };

  const handleLabourSubmit = async (values) => {
    await api.post('/labour', {
      ...values,
      projectId: project._id,
      companyId: 'company-build-vihar',
      dailyRate: Number(values.dailyRate || 0),
    });
    setLabourModalOpen(false);
    labourForm.resetFields();
    loadProjectData();
    message.success('Labour added to project');
  };

  const handleVendorSubmit = async (values) => {
    await api.post('/vendors', {
      ...values,
      projectId: project._id,
      companyId: 'company-build-vihar',
      suppliedMaterials: values.suppliedMaterials || [],
    });
    setVendorModalOpen(false);
    vendorForm.resetFields();
    loadProjectData();
    message.success('Vendor added to project');
  };

  const handleMaterialSubmit = async (values) => {
    await api.post('/materials', {
      ...values,
      projectId: project._id,
      companyId: 'company-build-vihar',
      currentQty: Number(values.currentQty || 0),
      stockValue: Number(values.stockValue || 0),
      averageRate: Number(values.averageRate || 0),
    });
    setMaterialModalOpen(false);
    materialForm.resetFields();
    loadProjectData();
    message.success('Material added to project');
  };

  const handleBillingSubmit = async (values) => {
    await api.post('/contract-records', {
      ...values,
      projectId: project._id,
      projectName: project.name,
      clientName: customer?.companyName || customer?.name || 'Customer',
      templateName: values.templateName || 'Project Billing Record',
      agreementType: values.agreementType || 'Project Agreement',
      constructionType: values.constructionType || 'Labour + Material',
      status: 'PENDING_APPROVAL',
      contractData: {
        projectName: project.name,
        clientName: customer?.companyName || customer?.name || 'Customer',
      },
      invoice: {
        invoiceNumber: values.invoiceNumber || `INV-${Date.now()}`,
        issueDate: new Date(),
        dueDate: new Date(Date.now() + 15 * 86400000),
        total: Number(values.total || 0),
        balance: Number(values.total || 0),
        status: 'DRAFT',
      },
    });
    message.success('Project billing record created');
    setBillingModalOpen(false);
    billingForm.resetFields();
    loadProjectData();
  };

  const handleUploadSubmit = async (values) => {
    const fileName = values.fileName || 'project-document.pdf';
    const fileType = values.fileType || 'application/pdf';
    const response = await api.post('/s3/presign', { fileName, fileType, projectId: project._id });
    message.success('Upload URL generated for project document');
    uploadForm.setFieldsValue({ uploadUrl: response.data.uploadUrl, fileUrl: response.data.fileUrl });
  };

  const handleProgressSubmit = (values) => {
    message.success('Daily site progress saved');
    console.log(values);
  };

  if (loading || !project) {
    return <Card loading />;
  }

  const taskColumns = [
    { title: 'Task', dataIndex: 'title' },
    { title: 'Priority', dataIndex: 'priority', render: (value) => <Tag color={value === 'URGENT' ? 'red' : value === 'HIGH' ? 'orange' : 'blue'}>{value}</Tag> },
    { title: 'Status', dataIndex: 'status' },
    { title: 'Progress', dataIndex: 'progress', render: (value) => `${value}%` },
    { title: 'Assignee', render: (_, record) => record.assignedTo?.name || record.createdBy || '-' },
  ];

  const agreementColumns = [
    { title: 'Title', dataIndex: 'templateName' },
    { title: 'Agreement No.', render: (_, record) => record.invoice?.invoiceNumber || record.agreementNumber || '—' },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'SIGNED' ? 'green' : v === 'APPROVED' ? 'blue' : 'gold'}>{v}</Tag> },
    { title: 'Value', render: (_, record) => `₹${Number(record.invoice?.total || record.contractValue || 0).toLocaleString('en-IN')}` },
  ];

  const documentColumns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Category', dataIndex: 'category' },
    { title: 'Uploaded By', dataIndex: 'uploadedBy' },
    { title: 'Date', render: (_, record) => new Date(record.createdAt).toLocaleDateString() },
  ];

  const progressColumns = [
    { title: 'Date', dataIndex: 'date' },
    { title: 'Work Done', dataIndex: 'progress', render: (v) => `${v}%` },
    { title: 'Labour', dataIndex: 'labour' },
    { title: 'Notes', dataIndex: 'notes' },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'On Track' ? 'green' : 'red'}>{v}</Tag> },
  ];

  const paymentColumns = [
    { title: 'Stage', dataIndex: 'stage' },
    { title: 'Amount', dataIndex: 'amount', render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}` },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'Paid' ? 'green' : v === 'Due' ? 'orange' : 'blue'}>{v}</Tag> },
  ];

  const paymentStages = [
    { stage: 'Site Mobilization', amount: 6000000, status: 'Paid' },
    { stage: 'Foundation', amount: 8500000, status: 'Paid' },
    { stage: 'Structure Works', amount: 12000000, status: 'Due' },
    { stage: 'Finishing', amount: 14500000, status: 'Scheduled' },
  ];

  return (
    <div>
      <Title level={3}>{project.name}</Title>

      <Card title="Quick Actions" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Button type="primary" onClick={() => setTaskModalOpen(true)}>New Task</Button>
          <Button onClick={() => setContractorModalOpen(true)}>Attach Contractors</Button>
          <Button onClick={() => setLabourModalOpen(true)}>Add Labour</Button>
          <Button onClick={() => setVendorModalOpen(true)}>Add Vendor</Button>
          <Button onClick={() => setMaterialModalOpen(true)}>Add Material</Button>
          <Button onClick={() => setBillingModalOpen(true)}>Create Billing</Button>
          <Button onClick={() => setUploadModalOpen(true)}>Upload Document</Button>
        </Space>
      </Card>

      <Card title="Customer / Company Profile" style={{ marginBottom: 16 }}>
        <Descriptions bordered column={4}>
          <Descriptions.Item label="Company">{customer ? (customer.companyName || customer.name) : 'Customer not mapped'}</Descriptions.Item>
          <Descriptions.Item label="Primary Contact">{customer ? (customer.name || '-') : '-'}</Descriptions.Item>
          <Descriptions.Item label="Contact">{customer ? (customer.mobile || customer.email || '-') : '-'}</Descriptions.Item>
          <Descriptions.Item label="GST / PAN">{customer ? (customer.gst || customer.pan || '-') : '-'}</Descriptions.Item>
          <Descriptions.Item label="Address">{customer ? (customer.address || '-') : '-'}</Descriptions.Item>
          <Descriptions.Item label="Project">{project.name}</Descriptions.Item>
          <Descriptions.Item label="Contract Value">₹{Number(agreementValue || 0).toLocaleString('en-IN')}</Descriptions.Item>
          <Descriptions.Item label="Agreement Status"><Tag color={contracts[0]?.status === 'SIGNED' ? 'green' : contracts[0]?.status === 'APPROVED' ? 'blue' : 'gold'}>{contracts[0]?.status || 'DRAFT'}</Tag></Descriptions.Item>
        </Descriptions>
      </Card>

      <Card>
        <Descriptions bordered column={4}>
          <Descriptions.Item label="Location">{project.siteAddress || project.location || project.site || '-'}</Descriptions.Item>
          <Descriptions.Item label="Manager">{project.createdBy || '-'}</Descriptions.Item>
          <Descriptions.Item label="Status"><Tag color={project.status === 'IN_PROGRESS' ? 'blue' : 'gold'}>{project.status}</Tag></Descriptions.Item>
          <Descriptions.Item label="Progress">{project.progress}%</Descriptions.Item>
          <Descriptions.Item label="Agreement No.">{contracts[0]?.invoice?.invoiceNumber || '—'}</Descriptions.Item>
          <Descriptions.Item label="Site">{project.site || '-'}</Descriptions.Item>
          <Descriptions.Item label="Description">{project.description || '-'}</Descriptions.Item>
          <Descriptions.Item label="Attached Contractors">{projectContractors.length ? projectContractors.map((con) => con.name).join(', ') : 'No contractors attached'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={6}><Card><Statistic title="Budget" value={Number(project.contractValue || agreementValue || 0)} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} /></Card></Col>
        <Col span={6}><Card><Statistic title="Spent" value={totalSpent} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} /></Card></Col>
        <Col span={6}><Card><Statistic title="Balance" value={remainingBudget} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} /></Card></Col>
        <Col span={6}><Card><Statistic title="Payment Due" value={Number(contracts[0]?.invoice?.balance || 0)} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} /></Card></Col>
      </Row>

      <Tabs
        defaultActiveKey="tasks"
        style={{ marginTop: 16 }}
        items={[
          {
            key: 'tasks',
            label: `Tasks (${tasks.length})`,
            children: <Table rowKey="_id" dataSource={tasks} columns={taskColumns} pagination={false} />,
          },
          {
            key: 'agreements',
            label: 'Agreements',
            children: <Table rowKey="_id" dataSource={contracts} columns={agreementColumns} pagination={false} />,
          },
          {
            key: 'documents',
            label: 'Documents',
            children: <Table rowKey="_id" dataSource={[]} columns={documentColumns} pagination={false} />,
          },
          {
            key: 'contractors',
            label: `Contractors (${projectContractors.length})`,
            children: (
              <Table
                rowKey="_id"
                dataSource={projectContractors}
                pagination={false}
                columns={[
                  { title: 'Name', dataIndex: 'name' },
                  { title: 'Company', dataIndex: 'companyName' },
                  { title: 'Work', dataIndex: 'workType' },
                  { title: 'Mobile', dataIndex: 'mobile' },
                  { title: 'Amount', render: (_, record) => `₹${Number(record.contractAmount || 0).toLocaleString('en-IN')}` },
                ]}
              />
            ),
          },
          {
            key: 'labour',
            label: `Labour (${projectLabour.length})`,
            children: (
              <Table
                rowKey="_id"
                dataSource={projectLabour}
                pagination={false}
                columns={[
                  { title: 'Worker', dataIndex: 'workerName' },
                  { title: 'Type', dataIndex: 'labourType' },
                  { title: 'Mobile', dataIndex: 'mobile' },
                  { title: 'Daily Rate', render: (_, record) => `₹${Number(record.dailyRate || 0).toLocaleString('en-IN')}` },
                  { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={value === 'ACTIVE' ? 'green' : 'orange'}>{value}</Tag> },
                ]}
              />
            ),
          },
          {
            key: 'suppliers',
            label: `Suppliers & Materials (${projectVendors.length + projectMaterials.length})`,
            children: (
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Card size="small" title="Project Vendors">
                    <Table
                      rowKey="_id"
                      dataSource={projectVendors}
                      pagination={false}
                      columns={[
                        { title: 'Vendor', dataIndex: 'name' },
                        { title: 'Company', dataIndex: 'companyName' },
                        { title: 'Category', dataIndex: 'category' },
                        { title: 'Materials', render: (_, record) => (record.suppliedMaterials || []).join(', ') || '—' },
                      ]}
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size="small" title="Project Materials">
                    <Table
                      rowKey="_id"
                      dataSource={projectMaterials}
                      pagination={false}
                      columns={[
                        { title: 'Material', dataIndex: 'name' },
                        { title: 'Category', dataIndex: 'category' },
                        { title: 'Qty', dataIndex: 'currentQty' },
                        { title: 'Rate', render: (_, record) => `₹${Number(record.averageRate || 0).toLocaleString('en-IN')}` },
                        { title: 'Status', render: (_, record) => <Tag color={Number(record.currentQty || 0) <= Number(record.minimumStock || 0) ? 'orange' : 'green'}>{Number(record.currentQty || 0) <= Number(record.minimumStock || 0) ? 'Low stock' : 'Healthy'}</Tag> },
                      ]}
                    />
                  </Card>
                </Col>
              </Row>
            ),
          },
          {
            key: 'cost',
            label: 'Cost & Expense',
            children: (
              <div>
                <Progress percent={project.contractValue ? Math.round((totalSpent / Number(project.contractValue)) * 100) : 0} status="active" />
                <Table rowKey="_id" dataSource={projectExpenses} columns={[
                  { title: 'Category', dataIndex: 'category' },
                  { title: 'Type', dataIndex: 'type', render: (v) => <Tag color={v === 'OUT' ? 'red' : 'green'}>{v}</Tag> },
                  { title: 'Amount', dataIndex: 'amount', render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}` },
                  { title: 'Reference', dataIndex: 'reference' },
                ]} />
              </div>
            ),
          },
          {
            key: 'payments',
            label: 'Payment Tracking',
            children: <Table rowKey="stage" dataSource={paymentStages} columns={paymentColumns} />,
          },
          {
            key: 'progress',
            label: 'Daily Progress + Photo Upload',
            children: (
              <Row gutter={[16, 16]}>
                <Col span={14}>
                  <Table rowKey="date" dataSource={[]} columns={progressColumns} />
                </Col>
                <Col span={10}>
                  <Card title="Log Daily Site Progress">
                    <Form layout="vertical" onFinish={handleProgressSubmit}>
                      <Form.Item name="date" label="Date" initialValue="2026-08-14">
                        <Input />
                      </Form.Item>
                      <Form.Item name="progress" label="Progress %" initialValue={75}>
                        <InputNumber min={0} max={100} style={{ width: '100%' }} />
                      </Form.Item>
                      <Form.Item name="labour" label="Labour Count" initialValue={92}>
                        <InputNumber min={0} style={{ width: '100%' }} />
                      </Form.Item>
                      <Form.Item name="notes" label="Work Details">
                        <Input.TextArea rows={3} />
                      </Form.Item>
                      <Form.Item label="Site Photo">
                        <Upload beforeUpload={() => false} multiple={false}>
                          <Button icon={<UploadOutlined />}>Upload Photo</Button>
                        </Upload>
                      </Form.Item>
                      <Space>
                        <Button type="primary" htmlType="submit">Save Progress</Button>
                      </Space>
                    </Form>
                  </Card>
                </Col>
              </Row>
            ),
          },
        ]}
      />

      <Modal open={taskModalOpen} title="Create Project Task" onCancel={() => setTaskModalOpen(false)} footer={null}>
        <Form form={taskForm} layout="vertical" onFinish={handleTaskSubmit}>
          <Form.Item name="title" label="Task" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="priority" label="Priority" initialValue="MEDIUM"><Select options={['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((value) => ({ value, label: value }))} /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="TODO"><Select options={['TODO', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'].map((value) => ({ value, label: value }))} /></Form.Item>
          <Form.Item name="progress" label="Progress"><InputNumber min={0} max={100} style={{ width: '100%' }} /></Form.Item>
          <Space>
            <Button onClick={() => setTaskModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Task</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={contractorModalOpen} title="Attach Contractors to Project" onCancel={() => setContractorModalOpen(false)} footer={null}>
        <Form form={contractorForm} layout="vertical" onFinish={handleContractorSubmit} initialValues={{ contractorIds: project.contractorIds || [] }}>
          <Form.Item name="contractorIds" label="Select Contractors">
            <Select mode="multiple" options={(allContractors || []).map((contractor) => ({ value: String(contractor._id), label: `${contractor.name} (${contractor.companyName || 'Contractor'})` }))} />
          </Form.Item>
          <Space>
            <Button onClick={() => setContractorModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={labourModalOpen} title="Add Labour to Project" onCancel={() => setLabourModalOpen(false)} footer={null}>
        <Form form={labourForm} layout="vertical" onFinish={handleLabourSubmit}>
          <Form.Item name="workerName" label="Worker Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="labourType" label="Labour Type" initialValue="Skilled"><Input /></Form.Item>
          <Form.Item name="dailyRate" label="Daily Rate" initialValue={0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="ACTIVE"><Select options={[{ value: 'ACTIVE', label: 'ACTIVE' }, { value: 'ON_LEAVE', label: 'ON_LEAVE' }]} /></Form.Item>
          <Space>
            <Button onClick={() => setLabourModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Labour</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={vendorModalOpen} title="Add Vendor to Project" onCancel={() => setVendorModalOpen(false)} footer={null}>
        <Form form={vendorForm} layout="vertical" onFinish={handleVendorSubmit}>
          <Form.Item name="name" label="Vendor Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="companyName" label="Company Name"><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="category" label="Category" initialValue="Material"><Select options={[{ value: 'Material', label: 'Material' }, { value: 'General', label: 'General' }, { value: 'Labour', label: 'Labour' }]} /></Form.Item>
          <Form.Item name="suppliedMaterials" label="Supplied Materials" initialValue={['Cement', 'Steel']}>
            <Select mode="tags" style={{ width: '100%' }} placeholder="Type material name and press enter" />
          </Form.Item>
          <Space>
            <Button onClick={() => setVendorModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Vendor</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={materialModalOpen} title="Add Material to Project" onCancel={() => setMaterialModalOpen(false)} footer={null}>
        <Form form={materialForm} layout="vertical" onFinish={handleMaterialSubmit}>
          <Form.Item name="name" label="Material Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="Category" initialValue="Cement"><Input /></Form.Item>
          <Form.Item name="unit" label="Unit" initialValue="Bag"><Select options={[{ value: 'Bag', label: 'Bag' }, { value: 'Qty', label: 'Qty' }, { value: 'Ton', label: 'Ton' }]} /></Form.Item>
          <Form.Item name="currentQty" label="Current Qty" initialValue={0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="averageRate" label="Average Rate" initialValue={0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="minimumStock" label="Minimum Stock" initialValue={0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="stockValue" label="Stock Value" initialValue={0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Space>
            <Button onClick={() => setMaterialModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Material</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={billingModalOpen} title="Create Project Contract/Billing" onCancel={() => setBillingModalOpen(false)} footer={null}>
        <Form form={billingForm} layout="vertical" onFinish={handleBillingSubmit}>
          <Form.Item name="templateName" label="Contract Name" initialValue="Project Billing Record"><Input /></Form.Item>
          <Form.Item name="agreementType" label="Agreement Type" initialValue="Project Agreement"><Select options={[{ value: 'Project Agreement', label: 'Project Agreement' }, { value: 'Contractor Agreement', label: 'Contractor Agreement' }]} /></Form.Item>
          <Form.Item name="constructionType" label="Construction Type" initialValue="Labour + Material"><Select options={[{ value: 'Labour Only', label: 'Labour Only' }, { value: 'Labour + Material', label: 'Labour + Material' }, { value: 'Material Supply Only', label: 'Material Supply Only' }]} /></Form.Item>
          <Form.Item name="invoiceNumber" label="Invoice Number" initialValue={`INV-${Date.now()}`}><Input /></Form.Item>
          <Form.Item name="total" label="Total Amount" initialValue={project.contractValue || 0}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Space>
            <Button onClick={() => setBillingModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Contract</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={uploadModalOpen} title="Upload Project Document" onCancel={() => setUploadModalOpen(false)} footer={null}>
        <Form form={uploadForm} layout="vertical" onFinish={handleUploadSubmit}>
          <Form.Item name="fileName" label="File Name" initialValue="project-document.pdf"><Input /></Form.Item>
          <Form.Item name="fileType" label="File Type" initialValue="application/pdf"><Select options={[{ value: 'application/pdf', label: 'PDF' }, { value: 'image/jpeg', label: 'Image' }, { value: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', label: 'Word' }]} /></Form.Item>
          <Form.Item name="uploadUrl" label="Upload URL"><Input readOnly /></Form.Item>
          <Form.Item name="fileUrl" label="File URL"><Input readOnly /></Form.Item>
          <Space>
            <Button onClick={() => setUploadModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Generate URL</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
