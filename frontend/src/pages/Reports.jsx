import { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Typography, Tag, Statistic } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function Reports() {
  const [projects, setProjects] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [agreements, setAgreements] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [projectsRes, transactionsRes, agreementsRes] = await Promise.all([
        api.get('/projects'),
        api.get('/transactions'),
        api.get('/contract-records'),
      ]);

      setProjects(projectsRes.data || []);
      setTransactions(transactionsRes.data || []);
      setAgreements(agreementsRes.data || []);
    };

    load();
  }, []);

  const totalCost = transactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const approvedCost = transactions.filter((item) => item.type === 'OUT').length;
  const pendingCost = transactions.filter((item) => item.type === 'IN').length;

  const reportSummary = [
    { title: 'Total Cost', value: totalCost },
    { title: 'Approved', value: approvedCost },
    { title: 'Pending', value: pendingCost },
    { title: 'Projects', value: projects.length },
  ];

  return (
    <div>
      <Title level={3}>Reports</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {reportSummary.map((item) => (
          <Col span={6} key={item.title}>
            <Card>
              <Statistic
                title={item.title}
                value={item.value}
                formatter={(value) => item.title === 'Total Cost' ? `₹${Number(value).toLocaleString('en-IN')}` : value}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card title="Expense Summary">
            <Table
              pagination={false}
              dataSource={transactions}
              columns={[
                { title: 'Project', dataIndex: 'projectId' },
                { title: 'Category', dataIndex: 'category' },
                { title: 'Amount', dataIndex: 'amount', render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}` },
                { title: 'Type', dataIndex: 'type', render: (v) => <Tag color={v === 'OUT' ? 'red' : 'green'}>{v}</Tag> },
              ]}
            />
          </Card>
        </Col>

        <Col span={12}>
          <Card title="Payment Tracking">
            <Table
              pagination={false}
              dataSource={projects.map((project) => ({
                name: project.name,
                due: `₹${Number(project.contractValue || 0).toLocaleString('en-IN')}`,
                status: project.status,
              }))}
              columns={[
                { title: 'Project', dataIndex: 'name' },
                { title: 'Due Amount', dataIndex: 'due' },
                { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'IN_PROGRESS' ? 'blue' : v === 'PLANNING' ? 'gold' : 'orange'}>{v}</Tag> },
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="Agreement Status">
            <Table
              pagination={false}
              dataSource={agreements}
              columns={[
                { title: 'Project', dataIndex: ['contractData', 'projectName'] },
                { title: 'Agreement No.', render: (_, record) => record.invoice?.invoiceNumber || '—' },
                { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
                { title: 'Value', render: (_, record) => `₹${Number(record.invoice?.total || 0).toLocaleString('en-IN')}` },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

