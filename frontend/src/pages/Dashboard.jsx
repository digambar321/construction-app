import { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Typography, Progress, List } from 'antd';
import { ArrowUpOutlined } from '@ant-design/icons';
import api from '../api.js';

const { Title, Text } = Typography;

const statusMap = {
  IN_PROGRESS: 'blue',
  PLANNING: 'gold',
  ON_HOLD: 'orange',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projectsRes, transactionsRes, contractsRes] = await Promise.all([
          api.get('/projects'),
          api.get('/transactions'),
          api.get('/contract-records'),
        ]);

        setProjects(projectsRes.data || []);
        setTransactions(transactionsRes.data || []);
        setContracts(contractsRes.data || []);
      } catch (error) {
        console.error('Dashboard fetch failed', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalBudget = projects.reduce((sum, project) => sum + Number(project.contractValue || 0), 0);
  const totalSpent = transactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalBalance = totalBudget - totalSpent;
  const dashboardStats = [
    { title: 'Active Projects', value: projects.length, change: `${projects.filter((p) => p.status === 'IN_PROGRESS').length} in progress`, color: '#1677ff' },
    { title: 'Project Value', value: `₹${totalBudget.toLocaleString('en-IN')}`, change: '+₹3.2Cr', color: '#52c41a' },
    { title: 'Expenses', value: `₹${totalSpent.toLocaleString('en-IN')}`, change: 'This month', color: '#fa8c16' },
    { title: 'Pending Contracts', value: contracts.filter((item) => item.status !== 'SIGNED').length, change: 'Awaiting signoff', color: '#eb2f96' },
  ];

  const recentProjects = projects.slice(0, 3);
  const taskSummary = [
    { status: 'Planning', value: projects.filter((project) => project.status === 'PLANNING').length, color: 'blue' },
    { status: 'In Progress', value: projects.filter((project) => project.status === 'IN_PROGRESS').length, color: 'orange' },
    { status: 'On Hold', value: projects.filter((project) => project.status === 'ON_HOLD').length, color: 'gold' },
    { status: 'Completed', value: projects.filter((project) => project.status === 'COMPLETED').length, color: 'green' },
  ];

  const projectCostOverview = [
    { title: 'Budget', value: totalBudget, color: '#1677ff' },
    { title: 'Spent', value: totalSpent, color: '#52c41a' },
    { title: 'Balance', value: totalBalance, color: '#fa8c16' },
    { title: 'Pending Payment', value: contracts.reduce((sum, item) => sum + Number(item.invoice?.balance || 0), 0), color: '#eb2f96' },
  ];

  const moduleSummary = [
    { title: 'Projects', value: projects.length },
    { title: 'Contractors', value: 8 },
    { title: 'Labour', value: 46 },
    { title: 'Materials', value: 23 },
    { title: 'Agreements', value: contracts.length },
  ];

  const progressTrend = [
    { label: 'Jan', value: 32 },
    { label: 'Feb', value: 46 },
    { label: 'Mar', value: 58 },
    { label: 'Apr', value: 67 },
    { label: 'May', value: 74 },
    { label: 'Jun', value: 82 },
  ];

  if (loading) {
    return <Card loading />;
  }

  return (
    <div>
      <Title level={3}>Dashboard</Title>

      <Row gutter={[16, 16]}>
        {dashboardStats.map((stat) => (
          <Col span={6} key={stat.title}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={<ArrowUpOutlined style={{ color: stat.color }} />}
                valueStyle={{ color: stat.color }}
                suffix={<Text type="secondary">{stat.change}</Text>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {moduleSummary.map((item) => (
          <Col span={5} key={item.title}>
            <Card className="stats-card">
              <div className="metric-title">{item.title}</div>
              <div className="metric-value">{item.value}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={16}>
          <Card title="Project Performance">
            <Table
              pagination={false}
              dataSource={recentProjects}
              columns={[
                { title: 'Project', dataIndex: 'name', key: 'name' },
                { title: 'Location', dataIndex: 'location', key: 'location' },
                { title: 'Status', dataIndex: 'status', key: 'status', render: (value) => <Tag color={statusMap[value] || 'blue'}>{value}</Tag> },
                { title: 'Progress', dataIndex: 'progress', key: 'progress', render: (value) => <Progress percent={value} size="small" /> },
              ]}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card title="Project Summary">
            <List
              dataSource={taskSummary}
              renderItem={(item) => (
                <List.Item>
                  <Text>{item.status}</Text>
                  <Tag color={item.color}>{item.value}</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Cost & Expense Summary">
            <Row gutter={[12, 12]}>
              {projectCostOverview.map((item) => (
                <Col span={12} key={item.title}>
                  <Card size="small" style={{ background: '#fafafa' }}>
                    <Statistic
                      title={item.title}
                      value={item.value}
                      formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
                      valueStyle={{ color: item.color }}
                    />
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col span={12}>
          <Card title="Progress Charts">
            <div style={{ display: 'flex', alignItems: 'flex-end', height: 170, gap: 12 }}>
              {progressTrend.map((item) => (
                <div key={item.label} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ height: 120, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <div style={{ width: '100%', maxWidth: 24, height: `${item.value}%`, background: '#1677ff', borderRadius: 8 }} />
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Latest Contract Activity">
            <Table
              size="small"
              pagination={false}
              dataSource={contracts.slice(0, 4)}
              columns={[
                { title: 'Contract', dataIndex: 'templateName' },
                { title: 'Status', dataIndex: 'status', render: (value) => <Tag color={statusMap[value] || 'default'}>{value}</Tag> },
                { title: 'Type', dataIndex: 'agreementType' },
              ]}
            />
          </Card>
        </Col>

        <Col span={12}>
          <Card title="Recent Transactions">
            <List
              dataSource={transactions.slice(0, 4)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={<Text strong>{item.category}</Text>}
                    description={item.description || item.reference || 'Transaction'}
                  />
                  <Tag color={item.type === 'OUT' ? 'red' : 'green'}>₹{Number(item.amount || 0).toLocaleString('en-IN')}</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

