import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, Modal, Table, Tag, message, InputNumber, Select, Space } from 'antd';
import api from '../api.js';

const statusOptions = ['DRAFT', 'APPROVED', 'SIGNED', 'REJECTED'];

export default function Agreements() {
  const [data, setData] = useState([]);
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    const [recordsRes, projectsRes] = await Promise.all([
      api.get('/contract-records'),
      api.get('/projects'),
    ]);
    setData(recordsRes.data || []);
    setProjects(projectsRes.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (record) => {
    setEditingId(record._id);
    form.setFieldsValue({
      project: record.contractData?.projectName || '',
      title: record.templateName,
      agreementNumber: record.invoice?.invoiceNumber || '',
      contractValue: record.invoice?.total || 0,
      status: record.status,
      clientSigned: record.signers?.some((item) => item.status === 'SIGNED') || false,
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: 'Delete agreement?',
      content: 'This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        await api.delete(`/contract-records/${id}`);
        message.success('Agreement deleted');
        loadData();
      },
    });
  };

  const handleSubmit = async (values) => {
    const payload = {
      templateName: values.title,
      templateId: editingId || `template-${Date.now()}`,
      agreementType: 'Project Agreement',
      constructionType: 'Labour + Material',
      status: values.status || 'DRAFT',
      contractData: {
        projectName: values.project,
        clientName: 'Customer',
      },
      invoice: {
        invoiceNumber: values.agreementNumber || `INV-${Date.now()}`,
        total: Number(values.contractValue || 0),
        balance: Number(values.contractValue || 0),
      },
    };

    if (editingId) {
      await api.put(`/contract-records/${editingId}`, payload);
      message.success('Agreement updated');
    } else {
      await api.post('/contract-records', payload);
      message.success('Agreement created');
    }

    setOpen(false);
    setEditingId(null);
    form.resetFields();
    loadData();
  };

  return (
    <Card
      title="Construction Agreements"
      extra={<Button type="primary" onClick={openAdd}>New Agreement</Button>}
    >
      <Table
        rowKey="_id"
        dataSource={data}
        columns={[
          { title: 'Project', dataIndex: ['contractData', 'projectName'] },
          { title: 'Title', dataIndex: 'templateName' },
          { title: 'Agreement No.', render: (_, r) => r.invoice?.invoiceNumber || '—' },
          { title: 'Value', render: (_, r) => `₹${Number(r.invoice?.total || 0).toLocaleString('en-IN')}` },
          { title: 'Status', dataIndex: 'status', render: (x) => <Tag color={x === 'SIGNED' ? 'green' : x === 'APPROVED' ? 'blue' : 'gold'}>{x}</Tag> },
          { title: 'Client Signed', render: (_, r) => (r.signers?.some((item) => item.status === 'SIGNED') ? 'Yes' : 'No') },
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

      <Modal
        width={700}
        open={open}
        title={editingId ? 'Edit Agreement' : 'New Agreement'}
        onCancel={() => {
          setOpen(false);
          setEditingId(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="project" label="Project" rules={[{ required: true }]}> 
            <Select options={projects.map((project) => ({ value: project.name, label: project.name }))} />
          </Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}> 
            <Input placeholder="Residential Construction Agreement" />
          </Form.Item>
          <Form.Item name="agreementNumber" label="Agreement Number">
            <Input />
          </Form.Item>
          <Form.Item name="contractValue" label="Contract Value">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="DRAFT">
            <Select options={statusOptions.map((status) => ({ value: status, label: status }))} />
          </Form.Item>
          <Form.Item name="clientSigned" label="Client Signed" initialValue={false}>
            <Select options={[{ value: true, label: 'Yes' }, { value: false, label: 'No' }]} />
          </Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">{editingId ? 'Update' : 'Save'}</Button>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
