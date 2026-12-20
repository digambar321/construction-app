import { Button, Card, Table, Tag, Typography, Row, Col, Statistic, Space, Modal, Form, Input, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import api from '../api.js';

const { Title } = Typography;

export default function Clients() {
  const [clientList, setClientList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const loadClients = async () => {
    const response = await api.get('/customers');
    setClientList(response.data || []);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    setEditingId(record._id);
    form.setFieldsValue(record);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: 'Delete client?',
      content: 'This client record will be removed from the dashboard.',
      okType: 'danger',
      onOk: async () => {
        await api.delete(`/customers/${id}`);
        message.success('Client deleted');
        loadClients();
      },
    });
  };

  const handleSubmit = async (values) => {
    if (editingId) {
      await api.put(`/customers/${editingId}`, values);
      message.success('Client updated');
    } else {
      await api.post('/customers', values);
      message.success('Client added');
    }

    setOpen(false);
    setEditingId(null);
    form.resetFields();
    loadClients();
  };

  return (
    <div>
      <Title level={3}>Clients</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={8}><Card><Statistic title="Active Clients" value={clientList.filter((item) => item.status === 'ACTIVE').length} /></Card></Col>
        <Col span={8}><Card><Statistic title="Pending Clients" value={clientList.filter((item) => item.status !== 'ACTIVE').length} /></Card></Col>
        <Col span={8}><Card><Statistic title="Total Clients" value={clientList.length} formatter={(value) => Number(value).toLocaleString('en-IN')} /></Card></Col>
      </Row>

      <Card extra={<Button type="primary" onClick={openAdd}>Add Client</Button>}>
        <Table
          rowKey="_id"
          dataSource={clientList}
          columns={[
            { title: 'Client Name', dataIndex: 'name' },
            { title: 'Company', dataIndex: 'companyName' },
            { title: 'Email', dataIndex: 'email' },
            { title: 'Phone', dataIndex: 'mobile' },
            { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={value === 'ACTIVE' ? 'green' : 'gold'}>{value}</Tag> },
            {
              title: 'Action',
              render: (_, record) => (
                <Space>
                  <Button size="small" onClick={() => openEdit(record)}>Edit</Button>
                  <Button size="small" danger onClick={() => handleDelete(record._id)}>Delete</Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal open={open} title={editingId ? 'Edit Client' : 'Add Client'} onCancel={() => setOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Client Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="companyName" label="Company Name"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="mobile" label="Phone"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input /></Form.Item>
          <Form.Item name="status" label="Status" initialValue="ACTIVE">
            <Select options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'PENDING', label: 'Pending' }]} />
          </Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">{editingId ? 'Update' : 'Save'}</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}

