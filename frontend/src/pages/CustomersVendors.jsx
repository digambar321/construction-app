import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function CustomersVendors() {
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [vendorOpen, setVendorOpen] = useState(false);
  const [customerForm] = Form.useForm();
  const [vendorForm] = Form.useForm();

  const load = async () => {
    const [customerRes, vendorRes] = await Promise.all([
      api.get('/customers'),
      api.get('/vendors'),
    ]);

    setCustomers(customerRes.data);
    setVendors(vendorRes.data);
  };

  useEffect(() => { load(); }, []);

  const saveCustomer = async (values) => {
    await api.post('/customers', values);
    customerForm.resetFields();
    setCustomerOpen(false);
    load();
  };

  const saveVendor = async (values) => {
    await api.post('/vendors', values);
    vendorForm.resetFields();
    setVendorOpen(false);
    load();
  };

  return (
    <Row gutter={16}>
      <Col span={12}>
        <Card title={<Title level={4}>Customer Management</Title>} extra={<Button type="primary" onClick={() => setCustomerOpen(true)}>Add Customer</Button>}>
          <Table rowKey="_id" dataSource={customers} columns={[
            { title: 'Name', dataIndex: 'name' },
            { title: 'Company', dataIndex: 'companyName' },
            { title: 'Mobile', dataIndex: 'mobile' },
            { title: 'Status', dataIndex: 'status', render: (value) => <Tag color="green">{value}</Tag> },
          ]} />
        </Card>
      </Col>

      <Col span={12}>
        <Card title={<Title level={4}>Vendor Management</Title>} extra={<Button type="primary" onClick={() => setVendorOpen(true)}>Add Vendor</Button>}>
          <Table rowKey="_id" dataSource={vendors} columns={[
            { title: 'Name', dataIndex: 'name' },
            { title: 'Company', dataIndex: 'companyName' },
            { title: 'Category', dataIndex: 'category' },
            { title: 'Status', dataIndex: 'status', render: (value) => <Tag color="blue">{value}</Tag> },
          ]} />
        </Card>
      </Col>

      <Modal open={customerOpen} title="Add Customer" footer={null} onCancel={() => setCustomerOpen(false)}>
        <Form form={customerForm} layout="vertical" onFinish={saveCustomer}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="companyName" label="Company Name"><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input /></Form.Item>
          <Form.Item name="gst" label="GST"><Input /></Form.Item>
          <Form.Item name="pan" label="PAN"><Input /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={3} /></Form.Item>
          <Space>
            <Button onClick={() => setCustomerOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={vendorOpen} title="Add Vendor" footer={null} onCancel={() => setVendorOpen(false)}>
        <Form form={vendorForm} layout="vertical" onFinish={saveVendor}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="companyName" label="Company Name"><Input /></Form.Item>
          <Form.Item name="mobile" label="Mobile"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="gst" label="GST"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input /></Form.Item>
          <Form.Item name="category" label="Category" initialValue="General"><Select options={[{ value: 'General', label: 'General' }, { value: 'Material', label: 'Material' }, { value: 'Labour', label: 'Labour' }]} /></Form.Item>
          <Space>
            <Button onClick={() => setVendorOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save</Button>
          </Space>
        </Form>
      </Modal>
    </Row>
  );
}
