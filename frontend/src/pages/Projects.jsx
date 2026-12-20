import { Button, Card, Col, Row, Table, Tag, Typography, Input, Select, Form, InputNumber, Modal, Space } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

const { Title } = Typography;

const statusColors = {
  IN_PROGRESS: 'blue',
  PLANNING: 'gold',
  ON_HOLD: 'orange',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

const statusOptions = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [draftFilters, setDraftFilters] = useState({ searchText: '', status: 'ALL', customerId: 'ALL' });
  const [appliedFilters, setAppliedFilters] = useState({ searchText: '', status: 'ALL', customerId: 'ALL' });

  const loadProjects = async () => {
    const [projectsRes, customersRes] = await Promise.all([
      api.get('/projects'),
      api.get('/customers'),
    ]);

    setProjects(projectsRes.data || []);
    setCustomers(customersRes.data || []);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const customerById = useMemo(() => customers.reduce((acc, customer) => {
    acc[customer._id] = customer;
    return acc;
  }, {}), [customers]);

  const filteredProjects = useMemo(() => {
    const searchText = (appliedFilters.searchText || '').trim().toLowerCase();

    return projects.filter((project) => {
      const customer = customerById[project.customerId];
      const customerName = customer ? (customer.companyName || customer.name || '') : '';
      const matchesSearch = !searchText || [
        project.name,
        project.location,
        project.site,
        project.createdBy,
        customerName,
      ].some((value) => String(value || '').toLowerCase().includes(searchText));

      const matchesStatus = appliedFilters.status === 'ALL' || project.status === appliedFilters.status;
      const matchesCustomer = appliedFilters.customerId === 'ALL' || project.customerId === appliedFilters.customerId;

      return matchesSearch && matchesStatus && matchesCustomer;
    });
  }, [projects, customerById, appliedFilters]);

  const handleApplyFilters = () => {
    setAppliedFilters({ ...draftFilters });
  };

  const handleClearFilters = () => {
    const cleared = { searchText: '', status: 'ALL', customerId: 'ALL' };
    setDraftFilters(cleared);
    setAppliedFilters(cleared);
  };

  const handleSave = async (values) => {
    const projectName = (values.name || '').trim();
    const managerName = (values.createdBy || '').trim() || JSON.parse(localStorage.getItem('build-vihar-user') || '{}')?.name || 'Admin User';

    if (!projectName) {
      form.setFields([
        {
          name: 'name',
          errors: ['Project name is required'],
        },
      ]);
      return;
    }

    const payload = {
      ...values,
      name: projectName,
      createdBy: managerName,
    };

    if (editingId) {
      await api.put(`/projects/${editingId}`, payload);
    } else {
      await api.post('/projects', payload);
    }

    setOpen(false);
    setEditingId(null);
    form.resetFields();
    loadProjects();
  };

  const handleDelete = async (id) => {
    await api.delete(`/projects/${id}`);
    loadProjects();
  };

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={3}>Projects</Title>
        </Col>
        <Col>
          <Button type="primary" onClick={() => { setOpen(true); setEditingId(null); form.resetFields(); }}>New Project</Button>
        </Col>
      </Row>

      <Card>
        <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
          <Col span={6}>
            <Input
              placeholder="Search project"
              value={draftFilters.searchText}
              onChange={(event) => setDraftFilters((current) => ({ ...current, searchText: event.target.value }))}
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="All status"
              value={draftFilters.status}
              style={{ width: '100%' }}
              onChange={(value) => setDraftFilters((current) => ({ ...current, status: value }))}
              options={[
                { value: 'ALL', label: 'All status' },
                ...statusOptions.map((value) => ({ value, label: value.replace('_', ' ') }))
              ]}
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="Client"
              value={draftFilters.customerId}
              style={{ width: '100%' }}
              onChange={(value) => setDraftFilters((current) => ({ ...current, customerId: value }))}
              options={[
                { value: 'ALL', label: 'All clients' },
                ...customers.map((customer) => ({ value: customer._id, label: customer.companyName || customer.name }))
              ]}
            />
          </Col>
          <Col span={6}>
            <Space>
              <Button onClick={handleApplyFilters}>Apply Filters</Button>
              <Button onClick={handleClearFilters}>Clear</Button>
            </Space>
          </Col>
        </Row>

        <Table
          rowKey="_id"
          dataSource={filteredProjects}
          columns={[
            {
              title: 'Project',
              dataIndex: 'name',
              render: (value, record) => (
                <Button type="link" onClick={() => navigate(`/project/${record._id}`)}>{value}</Button>
              ),
            },
            {
              title: 'Client',
              render: (_, record) => {
                const customer = customerById[record.customerId] || customers.find((entry) => (entry.companyName || entry.name || '').toLowerCase().includes((record.name || '').toLowerCase().split(' ')[0] || ''));
                return customer ? (customer.companyName || customer.name) : 'Not mapped';
              },
            },
            { title: 'Location', dataIndex: 'location' },
            { title: 'Manager', dataIndex: 'createdBy' },
            { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusColors[value] || 'blue'}>{value}</Tag> },
            { title: 'Progress', dataIndex: 'progress', render: (value) => `${value}%` },
            { title: 'Contract Value', dataIndex: 'contractValue', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
            {
              title: 'Action',
              render: (_, record) => (
                <Space>
                  <Button size="small" onClick={() => { setEditingId(record._id); setOpen(true); form.setFieldsValue(record); }}>Edit</Button>
                  <Button size="small" danger onClick={() => handleDelete(record._id)}>Delete</Button>
                </Space>
              )
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        title={editingId ? 'Edit Project' : 'Create Project'}
        onCancel={() => setOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Project Name" rules={[{ required: true, whitespace: true, message: 'Project name is required' }]}><Input /></Form.Item>
          <Form.Item name="location" label="Location"><Input /></Form.Item>
          <Form.Item name="site" label="Site"><Input /></Form.Item>
          <Form.Item name="createdBy" label="Manager" initialValue={JSON.parse(localStorage.getItem('build-vihar-user') || '{}')?.name || 'Admin User'}><Input /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="IN_PROGRESS"><Select options={statusOptions.map((value) => ({ value, label: value }))} /></Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="progress" label="Progress"><InputNumber min={0} max={100} style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="contractValue" label="Contract Value"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="received" label="Received"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="expenses" label="Expenses"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Form.Item name="description" label="Description"><Input.TextArea rows={4} /></Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
