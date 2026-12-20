import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function MaterialManagement() {
  const [materials, setMaterials] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const response = await api.get('/materials');
    setMaterials(response.data);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (values) => {
    if (editingId) {
      await api.put(`/materials/${editingId}`, values);
    } else {
      await api.post('/materials', values);
    }

    form.resetFields();
    setEditingId(null);
    setOpen(false);
    load();
  };

  return (
    <Card title={<Title level={4}>Material Management</Title>} extra={<Button type="primary" onClick={() => { setOpen(true); setEditingId(null); form.resetFields(); }}>Add Material</Button>}>
      <Table rowKey="_id" dataSource={materials} columns={[
        { title: 'Name', dataIndex: 'name' },
        { title: 'Category', dataIndex: 'category' },
        { title: 'Unit', dataIndex: 'unit' },
        { title: 'Current Qty', dataIndex: 'currentQty' },
        { title: 'Avg Rate', dataIndex: 'averageRate', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Stock Value', dataIndex: 'stockValue', render: (value) => `₹${Number(value || 0).toLocaleString('en-IN')}` },
        { title: 'Status', render: (_, record) => <Tag color={Number(record.currentQty || 0) <= Number(record.minimumStock || 0) ? 'orange' : 'green'}>{Number(record.currentQty || 0) <= Number(record.minimumStock || 0) ? 'Low stock' : 'Healthy'}</Tag> },
        {
          title: 'Action',
          render: (_, record) => (
            <Space>
              <Button size="small" onClick={() => { setEditingId(record._id); setOpen(true); form.setFieldsValue(record); }}>Edit</Button>
              <Button size="small" danger onClick={async () => { await api.delete(`/materials/${record._id}`); load(); }}>Delete</Button>
            </Space>
          ),
        },
      ]} />

      <Modal open={open} title={editingId ? 'Edit Material' : 'Add Material'} onCancel={() => setOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="projectId" label="Project ID" initialValue="project-demo-1"><Input /></Form.Item>
          <Form.Item name="name" label="Material Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="Category"><Input /></Form.Item>
          <Form.Item name="unit" label="Unit" initialValue="Qty"><Select options={[{ value: 'Qty', label: 'Qty' }, { value: 'Bag', label: 'Bag' }, { value: 'Ton', label: 'Ton' }]} /></Form.Item>
          <Form.Item name="openingQty" label="Opening Qty"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="purchasedQty" label="Purchased Qty"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="consumedQty" label="Consumed Qty"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="returnedQty" label="Returned Qty"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="currentQty" label="Current Qty"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="averageRate" label="Average Rate"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="minimumStock" label="Minimum Stock"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
