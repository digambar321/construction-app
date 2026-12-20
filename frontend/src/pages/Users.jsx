import { Card, Table, Tag, Typography, Button, Modal, Form, Input, Select, Space } from 'antd';
import { useEffect, useState } from 'react';
import api from '../api.js';

const { Title } = Typography;

export default function Users() {
  const [userList, setUserList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();

  const loadUsers = async () => {
    const response = await api.get('/auth/users');
    setUserList(response.data || []);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openAddModal = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingUser(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    // This route is not implemented in backend, so we keep UI local-only for now.
    setUserList((prev) => prev.filter((user) => user._id !== id));
  };

  const handleSubmit = async (values) => {
    if (editingUser) {
      setUserList((prev) => prev.map((user) => (user._id === editingUser._id ? { ...user, ...values } : user)));
    } else {
      const newUser = {
        _id: `local-${Date.now()}`,
        ...values,
      };
      setUserList((prev) => [newUser, ...prev]);
    }

    setIsModalOpen(false);
    form.resetFields();
    setEditingUser(null);
  };

  return (
    <div>
      <Title level={3}>Users & Roles</Title>
      <Card extra={<Button type="primary" onClick={openAddModal}>Add User</Button>}>
        <Table
          rowKey="_id"
          dataSource={userList}
          columns={[
            { title: 'Name', dataIndex: 'name' },
            { title: 'Email', dataIndex: 'email' },
            { title: 'Role', dataIndex: 'role' },
            { title: 'Mobile', dataIndex: 'mobile' },
            { title: 'Status', render: () => <Tag color="green">Active</Tag> },
            {
              title: 'Action',
              render: (_, record) => (
                <Space>
                  <Button size="small" onClick={() => openEditModal(record)}>Edit</Button>
                  <Button size="small" danger onClick={() => handleDelete(record._id)}>Delete</Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title={editingUser ? 'Edit User' : 'Add User'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingUser(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Please enter name' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Please enter valid email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="mobile" label="Mobile" rules={[{ required: true, message: 'Please enter mobile' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true, message: 'Please select role' }]}>
            <Select options={['admin', 'project_manager', 'site_engineer', 'finance', 'client_manager'].map((role) => ({ value: role, label: role }))} />
          </Form.Item>
          <Space>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">{editingUser ? 'Update' : 'Save'}</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
