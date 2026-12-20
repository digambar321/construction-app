import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function ContractorManagement() {
  const [contractors, setContractors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const response = await api.get('/contractors');
    setContractors(response.data);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (values) => {
    if (editingId) {
      await api.put(`/contractors/${editingId}`, values);
    } else {
      await api.post('/contractors', values);
    }

    form.resetFields();
    setEditingId(null);
    setOpen(false);
    load();
  };

  return (
    <Card title={<Title level={4}>Contractor Management</Title>} extra={<Button type="primary" onClick={() => { setOpen(true); setEditingId(null); form.resetFields(); }}>Add Contractor</Button>}>
      <Table rowKey="_id" dataSource={contractors} columns={[
        { title: 'Name', dataIndex: 'name' },
        { title: 'Company', dataIndex: 'companyName' },
        { title: 'Work Type', dataIndex: 'workType' },
        { title: 'Contract Amount', dataIndex: 'contractAmount', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Paid', dataIndex: 'paidAmount', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Balance', dataIndex: 'balance', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={value === 'ACTIVE' ? 'green' : 'orange'}>{value}</Tag> },
        {
          title: 'Action',
          render: (_, record) => (
            <Space>
              <Button size="small" onClick={() => { setEditingId(record._id); setOpen(true); form.setFieldsValue(record); }}>Edit</Button>
              <Button size="small" danger onClick={async () => { await api.delete(`/contractors/${record._id}`); load(); }}>Delete</Button>
            </Space>
          ),
        },
      ]} />

      <Modal open={open} title={editingId ? 'Edit Contractor' : 'Add Contractor'} onCancel={() => setOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="projectId" label="Project ID" initialValue="project-demo-1"><Input /></Form.Item>
          <Form.Item name="name" label="Contractor Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="companyName" label="Company Name"><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="workType" label="Work Type"><Input /></Form.Item>
          <Form.Item name="scope" label="Scope"><Input /></Form.Item>
          <Form.Item name="contractAmount" label="Contract Amount"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="paidAmount" label="Paid Amount"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="ACTIVE"><Select options={[{ value: 'ACTIVE', label: 'ACTIVE' }, { value: 'PENDING', label: 'PENDING' }]} /></Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
