import { useEffect, useState } from 'react';
import { Button, Card, Col, Row, Space, Table, Tag, Typography } from 'antd';
import api from '../api.js';

const { Title, Text } = Typography;

const statusColors = {
  DRAFT: 'default',
  PENDING_APPROVAL: 'gold',
  APPROVED: 'blue',
  SIGNED: 'green',
  REJECTED: 'red',
};

export default function ApprovalDashboard() {
  const [records, setRecords] = useState([]);

  const loadRecords = async () => {
    const response = await api.get('/contract-records');
    setRecords(response.data);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const sendReminder = async (recordId) => {
    await api.post(`/contract-records/${recordId}/remind`, { email: 'client@example.com', note: 'Please review and sign the contract.' });
    loadRecords();
  };

  return (
    <Card title={<Title level={4}>Approval Dashboard & Audit Trail</Title>}>
      <Row gutter={16}>
        <Col span={12}>
          <Card size="small" title="Approval Summary">
            <Space direction="vertical">
              <Text>Total Records: {records.length}</Text>
              <Text>Pending Approval: {records.filter((item) => item.status === 'PENDING_APPROVAL').length}</Text>
              <Text>Approved: {records.filter((item) => item.status === 'APPROVED').length}</Text>
              <Text>Signed: {records.filter((item) => item.status === 'SIGNED').length}</Text>
            </Space>
          </Card>
        </Col>

        <Col span={12}>
          <Card size="small" title="Reminder Center">
            {records.map((record) => (
              <div key={record._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text>{record.templateName}</Text>
                <Button size="small" onClick={() => sendReminder(record._id)}>Send Reminder</Button>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Card size="small" title="Audit Trail" style={{ marginTop: 16 }}>
        <Table
          rowKey="_id"
          dataSource={records}
          pagination={false}
          columns={[
            { title: 'Contract', dataIndex: 'templateName' },
            { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusColors[value] || 'default'}>{value}</Tag> },
            { title: 'Created', dataIndex: 'createdAt', render: (value) => new Date(value).toLocaleDateString() },
            {
              title: 'Audit Log',
              render: (_, record) => (
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {(record.approvalHistory || []).map((entry, idx) => (
                    <li key={`${entry.action}-${idx}`}>
                      <Text>{entry.action}</Text> — <Text type="secondary">{entry.note}</Text>
                    </li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
      </Card>
    </Card>
  );
}
