import { useEffect, useState } from 'react';
import { Card, Descriptions, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function Company() {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    const loadCompany = async () => {
      const response = await api.get('/company');
      setCompany(response.data);
    };

    loadCompany();
  }, []);

  if (!company) {
    return <Card loading />;
  }

  return (
    <div>
      <Title level={3}>Company Profile</Title>
      <Card>
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Company Name">{company.name}</Descriptions.Item>
          <Descriptions.Item label="Address">{company.address}</Descriptions.Item>
          <Descriptions.Item label="Email">{company.email}</Descriptions.Item>
          <Descriptions.Item label="Phone">{company.phone}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
