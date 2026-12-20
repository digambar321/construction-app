import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

const statusOptions = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export default function ProjectCrud() {
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const loadProjects = async () => {
    const response = await api.get('/projects');
    setProjects(response.data);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleSave = async (values) => {
    const managerName = (values.createdBy || '').trim() || JSON.parse(localStorage.getItem('build-vihar-user') || '{}')?.name || 'Admin User';
    const payload = {
      ...values,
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
    <Card
      title={<Title level={4}>Project Management</Title>}
      extra={<Button type="primary" onClick={() => { setOpen(true); setEditingId(null); form.resetFields(); }}>New Project</Button>}
    >
      <Table
        rowKey="_id"
        dataSource={projects}
        columns={[
          { title: 'Project', dataIndex: 'name' },
          { title: 'Location', dataIndex: 'location' },
          { title: 'Status', dataIndex: 'status', render: (value) => <Tag>{value}</Tag> },
          { title: 'Progress', dataIndex: 'progress', render: (value) => `${value}%` },
          { title: 'Contract', dataIndex: 'contractValue', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
          { title: 'Received', dataIndex: 'received', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
          {
            title: 'Action',
            render: (_, record) => (
              <Space>
                <Button size="small" onClick={() => { setEditingId(record._id); setOpen(true); form.setFieldsValue(record); }}>Edit</Button>
                <Button size="small" danger onClick={() => handleDelete(record._id)}>Delete</Button>
              </Space>
            ),
          },
        ]}
      />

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
    </Card>
  );
}
