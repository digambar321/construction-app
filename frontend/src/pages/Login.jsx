import { Button, Card, Checkbox, Col, Divider, Form, Input, Row, Space, Typography } from 'antd';
import { GoogleOutlined, MobileOutlined, SafetyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

const { Title, Text } = Typography;

export default function Login() {
  const navigate = useNavigate();

  const handleLocalLogin = async (values) => {
    try {
      const payload = values.email
        ? { email: values.email, password: values.password }
        : { mobile: values.mobile, password: values.password };

      const response = await api.post('/auth/login', payload);
      localStorage.setItem('build-vihar-token', response.data.token);
      localStorage.setItem('build-vihar-user', JSON.stringify(response.data.user));
      api.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
      navigate('/dashboard');
      window.location.reload();
    } catch (error) {
      alert(error?.response?.data?.message || 'Login failed');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const response = await api.post('/auth/google-login', { name: 'Google User', email: 'user@gmail.com' });
      localStorage.setItem('build-vihar-token', response.data.token);
      localStorage.setItem('build-vihar-user', JSON.stringify(response.data.user));
      navigate('/dashboard');
      window.location.reload();
    } catch (error) {
      alert(error?.response?.data?.message || 'Google login failed');
    }
  };

  const handleSendOtp = async () => {
    const mobile = document.getElementById('otp-mobile')?.value;
    if (!mobile) {
      alert('Please enter a mobile number first.');
      return;
    }

    try {
      const response = await api.post('/auth/send-otp', { mobile });
      alert(`${response.data.message} OTP: ${response.data.otp}`);
    } catch (error) {
      alert(error?.response?.data?.message || 'OTP failed');
    }
  };

  return (
    <div className="login-wrapper">
      <Card className="login-card" bodyStyle={{ padding: 0 }}>
        <Row>
          <Col xs={24} md={11} className="login-hero">
            <div className="brand-box login-brand" style={{ padding: 0, borderBottom: 'none', marginBottom: 24 }}>
              <img src="/build-vihar-logo.svg" alt="Build Vihar logo" className="brand-mark brand-image" />
              <div>
                <div className="brand-text">BUILD VIHAR</div>
                <div className="brand-subtext">Build Better, Together</div>
              </div>
            </div>

            <Title level={2} style={{ color: '#fff' }}>Welcome back</Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              Construction management designed for projects, teams, and site performance.
            </Text>

            <div style={{ marginTop: 32, display: 'grid', gap: 14 }}>
              <div className="login-badge"><SafetyOutlined /> Secure project and payroll access</div>
              <div className="login-badge"><MobileOutlined /> Mobile OTP login</div>
              <div className="login-badge"><GoogleOutlined /> Gmail login support</div>
            </div>
          </Col>

          <Col xs={24} md={13} className="auth-form">
            <Title level={3} style={{ marginBottom: 8 }}>Sign in</Title>
            <Text type="secondary">Use your email, mobile, Gmail, or OTP verification.</Text>

            <Form layout="vertical" onFinish={handleLocalLogin} style={{ marginTop: 22 }}>
              <Form.Item label="Email or Mobile" name="email">
                <Input placeholder="admin@buildvihar.com or +91XXXXXXXXXX" />
              </Form.Item>
              <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Password is required' }]}>
                <Input.Password placeholder="Enter password" />
              </Form.Item>

              <div className="login-actions">
                <Checkbox>Remember me</Checkbox>
                <a href="#">Forgot password?</a>
              </div>

              <Button type="primary" htmlType="submit" block size="large" style={{ borderRadius: 12 }}>
                Login
              </Button>

              <Divider plain>or continue with</Divider>

              <Space direction="vertical" style={{ width: '100%' }}>
                <Button className="google-button" icon={<GoogleOutlined />} onClick={handleGoogleLogin}>
                  Continue with Gmail
                </Button>

                <div className="mobile-callout">
                  <Input id="otp-mobile" placeholder="Enter mobile number for OTP login" style={{ marginBottom: 12 }} />
                  <Button block onClick={handleSendOtp}>Send OTP</Button>
                </div>
              </Space>
            </Form>
          </Col>
        </Row>
      </Card>
    </div>
  );
}
