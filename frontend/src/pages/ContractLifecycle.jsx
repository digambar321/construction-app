import { useEffect, useState } from 'react';
import { Button, Card, Col, Divider, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title, Text } = Typography;

const statusColors = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'gold',
  APPROVED: 'blue',
  SIGNED: 'green',
  REJECTED: 'red',
};

export default function ContractLifecycle() {
  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form] = Form.useForm();

  const loadRecords = async () => {
    const response = await api.get('/contract-records');
    setRecords(response.data);
    if (!selectedRecord && response.data.length) {
      setSelectedRecord(response.data[0]);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const createRecord = async (values) => {
    await api.post('/contract-records', {
      ...values,
      templateId: values.templateId || 'template-demo',
      templateName: values.templateName || 'Work Order Agreement',
      agreementType: values.agreementType || 'Project Agreement',
      constructionType: values.constructionType || 'Labour Only',
      status: 'PENDING_APPROVAL',
      contractData: {
        projectName: values.projectName || 'Project Alpha',
        clientName: values.clientName || 'Client Name',
      },
    });
    form.resetFields();
    loadRecords();
  };

  const approveRecord = async (recordId) => {
    await api.post(`/contract-records/${recordId}/approve`, { note: 'Approved by management' });
    loadRecords();
  };

  const signRecord = async (recordId) => {
    await api.post(`/contract-records/${recordId}/sign`, { signerName: 'Client Representative', email: 'client@example.com' });
    loadRecords();
  };

  const generateInvoice = async (record) => {
    const payload = {
      invoiceNumber: `INV-${Date.now()}`,
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 15 * 86400000),
      total: 750000,
      balance: 750000,
      status: 'ISSUED',
    };

    const updated = { ...record, invoice: payload, status: 'APPROVED' };
    await api.put(`/contract-records/${record._id}`, updated);
    loadRecords();
  };

  return (
    <Card title={<Title level={4}>Contract Lifecycle & Billing</Title>}>
      <Row gutter={16}>
        <Col span={12}>
          <Card size="small" title="Create Contract Record">
            <Form form={form} layout="vertical" onFinish={createRecord}>
              <Form.Item name="templateName" label="Contract Name" initialValue="Work Order Agreement">
                <Input />
              </Form.Item>
              <Form.Item name="agreementType" label="Agreement Type" initialValue="Project Agreement">
                <Select options={[{ value: 'Project Agreement', label: 'Project Agreement' }, { value: 'Contractor Agreement', label: 'Contractor Agreement' }]} />
              </Form.Item>
              <Form.Item name="constructionType" label="Construction Type" initialValue="Labour + Material">
                <Select options={[{ value: 'Labour Only', label: 'Labour Only' }, { value: 'Labour + Material', label: 'Labour + Material' }, { value: 'Material Supply Only', label: 'Material Supply Only' }]} />
              </Form.Item>
              <Form.Item name="projectName" label="Project Name" initialValue="Project Alpha">
                <Input />
              </Form.Item>
              <Form.Item name="clientName" label="Client Name" initialValue="Client Name">
                <Input />
              </Form.Item>
              <Button type="primary" htmlType="submit">Save Contract</Button>
            </Form>
          </Card>
        </Col>

        <Col span={12}>
          <Card size="small" title="Contract Records">
            <Table
              rowKey="_id"
              dataSource={records}
              pagination={false}
              onRow={(record) => ({ onClick: () => setSelectedRecord(record) })}
              columns={[
                { title: 'Contract', dataIndex: 'templateName' },
                { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusColors[value] || 'default'}>{value}</Tag> },
                { title: 'Type', dataIndex: 'agreementType' },
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Divider />

      {selectedRecord && (
        <Row gutter={16}>
          <Col span={12}>
            <Card size="small" title="Approval & Signing">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text strong>Status:</Text>
                <Tag color={statusColors[selectedRecord.status] || 'default'}>{selectedRecord.status}</Tag>
                <Space>
                  <Button type="primary" onClick={() => approveRecord(selectedRecord._id)}>Approve</Button>
                  <Button onClick={() => signRecord(selectedRecord._id)}>Mark Signed</Button>
                </Space>
                <Divider />
                <Text strong>Approval History</Text>
                {(selectedRecord.approvalHistory || []).map((entry, idx) => (
                  <div key={`${entry.action}-${idx}`}>
                    <Text>{entry.action}</Text> — <Text type="secondary">{entry.note}</Text>
                  </div>
                ))}
              </Space>
            </Card>
          </Col>

          <Col span={12}>
            <Card size="small" title="Invoice & Payment Schedule">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text strong>Invoice Number:</Text>
                <Text>{selectedRecord.invoice?.invoiceNumber || 'Not generated'}</Text>
                <Text strong>Total:</Text>
                <Text>₹{selectedRecord.invoice?.total || 0}</Text>
                <Button type="default" onClick={() => generateInvoice(selectedRecord)}>Generate Invoice</Button>
                <Divider />
                <Table
                  size="small"
                  pagination={false}
                  dataSource={selectedRecord.paymentSchedule || []}
                  columns={[
                    { title: 'Schedule', dataIndex: 'label' },
                    { title: 'Amount', dataIndex: 'amount', render: (value) => `₹${value}` },
                    { title: 'Due', dataIndex: 'dueDate', render: (value) => new Date(value).toLocaleDateString() },
                    { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={value === 'PAID' ? 'green' : 'gold'}>{value}</Tag> },
                  ]}
                />
              </Space>
            </Card>
          </Col>
        </Row>
      )}
    </Card>
  );
}
