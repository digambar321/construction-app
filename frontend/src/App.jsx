import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  AppstoreOutlined,
  BarChartOutlined,
  DashboardOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuOutlined,
  ProjectOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Badge, Button, Drawer, Layout, Menu, Space, Typography } from 'antd';
import api from './api.js';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetailPage from './pages/ProjectDetailPage.jsx';
import Agreements from './pages/Agreements.jsx';
import AgreementBuilder from './pages/AgreementBuilder.jsx';
import Reports from './pages/Reports.jsx';
import ContractorManagement from './pages/ContractorManagement.jsx';
import ApprovalDashboard from './pages/ApprovalDashboard.jsx';

const { Header, Content, Sider } = Layout;
const { Text } = Typography;

const isAuthenticated = () => Boolean(localStorage.getItem('build-vihar-token'));

const navItems = [
  { key: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: <DashboardOutlined /> },
  { key: 'projects', label: 'Projects', to: '/projects', icon: <ProjectOutlined /> },
  { key: 'contractors', label: 'Contractors', to: '/contractors', icon: <ToolOutlined /> },
  { key: 'agreements', label: 'Agreements', to: '/agreements', icon: <FileTextOutlined /> },
  { key: 'agreement-builder', label: 'Agreement Builder', to: '/agreement-builder', icon: <FileTextOutlined /> },
  { key: 'approval-dashboard', label: 'Approval Dashboard', to: '/approval-dashboard', icon: <BarChartOutlined /> },
  { key: 'reports', label: 'Reports', to: '/reports', icon: <BarChartOutlined /> },
];

function ProtectedRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) {
      setTaskCount(0);
      return;
    }

    api.get('/tasks')
      .then((response) => setTaskCount((response.data || []).length))
      .catch(() => setTaskCount(0));
  }, [location.pathname]);

  const activeKey = useMemo(() => {
    const item = navItems.find((entry) => location.pathname.startsWith(entry.to));
    return item ? item.key : 'dashboard';
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem('build-vihar-token');
    localStorage.removeItem('build-vihar-user');
    window.location.href = '/login';
  };

  const menuNode = (
    <Menu
      theme="dark"
      selectedKeys={[activeKey]}
      mode="inline"
      items={navItems.map((item) => ({
        key: item.key,
        icon: item.icon,
        label: <NavLink to={item.to}>{item.label}</NavLink>,
      }))}
    />
  );

  return (
    <Layout className="app-shell">
      {!isMobile && (
        <Sider width={240} className="sidebar">
          <div className="brand-box">
            <img src="/build-vihar-logo.svg" alt="Build Vihar logo" className="brand-mark brand-image" />
            <div>
              <div className="brand-text">BUILD VIHAR</div>
              <div className="brand-subtext">Build Better, Together</div>
            </div>
          </div>
          {menuNode}
          <div style={{ padding: '12px 18px', marginTop: 'auto' }}>
            <Button
              block
              type="text"
              icon={<LogoutOutlined />}
              onClick={logout}
              style={{ color: 'white', textAlign: 'left' }}
            >
              Logout
            </Button>
          </div>
        </Sider>
      )}

      <Layout>
        <Header className="topbar" style={{ padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Space>
            {isMobile && (
              <Button type="text" icon={<MenuOutlined />} onClick={() => setMobileOpen(true)} />
            )}
            <Text strong style={{ fontSize: 18 }}>ABC Construction Pvt. Ltd.</Text>
          </Space>
          <Space size="middle">
            <Badge count={taskCount} color="#1677ff">
              <Button type="text" style={{ color: '#fff', fontWeight: 600 }}>Tasks</Button>
            </Badge>
            <Badge count={1} color="#52c41a">
              <Avatar style={{ background: '#0d2d62' }} icon={<UserOutlined />} />
            </Badge>
            <Text style={{ color: '#fff' }}>Admin User</Text>
          </Space>
        </Header>

        <Drawer
          title="Build Vihar"
          placement="left"
          onClose={() => setMobileOpen(false)}
          open={mobileOpen}
          bodyStyle={{ padding: 0 }}
          className="sidebar-mobile"
        >
          <div className="brand-box">
            <img src="/build-vihar-logo.svg" alt="Build Vihar logo" className="brand-mark brand-image" />
            <div>
              <div className="brand-text">BUILD VIHAR</div>
              <div className="brand-subtext">Build Better, Together</div>
            </div>
          </div>
          <div style={{ paddingTop: 12 }}>{menuNode}</div>
          <div style={{ padding: 16 }}>
            <Button block danger onClick={logout} icon={<LogoutOutlined />}>
              Logout
            </Button>
          </div>
        </Drawer>

        <Content className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
            <Route path="/project/:id" element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />
            <Route path="/project-detail/:id" element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />
            <Route path="/contractors" element={<ProtectedRoute><ContractorManagement /></ProtectedRoute>} />
            <Route path="/agreements" element={<ProtectedRoute><Agreements /></ProtectedRoute>} />
            <Route path="/agreement-builder" element={<ProtectedRoute><AgreementBuilder /></ProtectedRoute>} />
            <Route path="/approval-dashboard" element={<ProtectedRoute><ApprovalDashboard /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
