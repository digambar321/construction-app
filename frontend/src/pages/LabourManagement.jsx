import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function LabourManagement() {
  const [labour, setLabour] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const response = await api.get('/labour');
    setLabour(response.data);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (values) => {
    if (editingId) {
      await api.put(`/labour/${editingId}`, values);
    } else {
      await api.post('/labour', values);
    }

    form.resetFields();
    setEditingId(null);
    setOpen(false);
    load();
  };

  return (
    <Card title={<Title level={4}>Labour Management</Title>} extra={<Button type="primary" onClick={() => { setOpen(true); setEditingId(null); form.resetFields(); }}>Add Worker</Button>}>
      <Table rowKey="_id" dataSource={labour} columns={[
        { title: 'Worker', dataIndex: 'workerName' },
        { title: 'Type', dataIndex: 'labourType' },
        { title: 'Mobile', dataIndex: 'mobile' },
        { title: 'Daily Rate', dataIndex: 'dailyRate', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={value === 'ACTIVE' ? 'green' : 'orange'}>{value}</Tag> },
        {
          title: 'Action',
          render: (_, record) => (
            <Space>
              <Button size="small" onClick={() => { setEditingId(record._id); setOpen(true); form.setFieldsValue(record); }}>Edit</Button>
              <Button size="small" danger onClick={async () => { await api.delete(`/labour/${record._id}`); load(); }}>Delete</Button>
            </Space>
          ),
        },
      ]} />

      <Modal open={open} title={editingId ? 'Edit Worker' : 'Add Worker'} onCancel={() => setOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="projectId" label="Project ID" initialValue="project-demo-1"><Input /></Form.Item>
          <Form.Item name="workerName" label="Worker Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="labourType" label="Labour Type"><Input /></Form.Item>
          <Form.Item name="dailyRate" label="Daily Rate"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="ACTIVE"><Select options={[{ value: 'ACTIVE', label: 'ACTIVE' }, { value: 'ON_LEAVE', label: 'ON_LEAVE' }]} /></Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
