import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import api from '../api.js';

const { Title, Text } = Typography;

const defaultFields = [
  { key: 'projectName', label: 'Project Name', type: 'text', required: true, order: 1, section: 'basic' },
  { key: 'clientName', label: 'Client Name', type: 'text', required: true, order: 2, section: 'basic' },
  { key: 'contractorName', label: 'Contractor Name', type: 'text', required: true, order: 3, section: 'basic' },
  { key: 'scopeOfWork', label: 'Scope of Work', type: 'textarea', required: true, order: 4, section: 'scope' },
  { key: 'startDate', label: 'Start Date', type: 'date', required: false, order: 5, section: 'schedule' },
  { key: 'completionDate', label: 'Completion Date', type: 'date', required: false, order: 6, section: 'schedule' },
];

const typeOptions = [
  { value: 'text', label: 'Text' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Select' },
];

const sectionOptions = [
  { value: 'basic', label: 'Basic' },
  { value: 'scope', label: 'Scope' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'payment', label: 'Payment' },
];

const makeField = (overrides = {}) => ({
  key: `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  label: 'New Field',
  type: 'text',
  required: false,
  order: 1,
  section: 'basic',
  ...overrides,
});

const buildSampleValue = (field) => {
  switch (field.type) {
    case 'number':
      return '12345';
    case 'date':
      return '2026-08-29';
    case 'textarea':
      return 'This is the detailed text that will appear in the final agreement document.';
    case 'select':
      return 'Option A';
    default:
      return `${field.label || 'Sample Value'}`;
  }
};

export default function AgreementBuilder() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editorForm] = Form.useForm();
  const [fieldForm] = Form.useForm();
  const [fieldDraft, setFieldDraft] = useState(makeField());
  const [previewValues, setPreviewValues] = useState({});

  const selectedTemplate = useMemo(
    () => templates.find((template) => template._id === selectedTemplateId) || templates[0] || null,
    [templates, selectedTemplateId]
  );

  const sortedFields = useMemo(
    () => [...(selectedTemplate?.fields || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [selectedTemplate]
  );

  useEffect(() => {
    if (!selectedTemplate) return;
    const nextValues = {};
    sortedFields.forEach((field) => {
      nextValues[field.key] = previewValues[field.key] || buildSampleValue(field);
    });
    setPreviewValues(nextValues);
  }, [selectedTemplate?._id]);

  const loadTemplates = async () => {
    const response = await api.get('/agreement-templates');
    setTemplates(response.data);
    if (!selectedTemplateId && response.data.length) {
      setSelectedTemplateId(response.data[0]._id);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    editorForm.resetFields();
    editorForm.setFieldsValue({
      name: '',
      agreementType: 'Project Agreement',
      constructionType: 'Labour Only',
      fields: defaultFields,
    });
    setOpen(true);
  };

  const openEditModal = (template) => {
    setEditingId(template._id);
    editorForm.setFieldsValue({
      name: template.name,
      agreementType: template.agreementType,
      constructionType: template.constructionType,
      fields: template.fields?.length ? template.fields : defaultFields,
    });
    setOpen(true);
  };

  const saveTemplate = async (values) => {
    const payload = {
      ...values,
      fields: (values.fields || []).map((field, index) => ({
        ...field,
        order: index + 1,
      })),
    };

    if (editingId) {
      await api.put(`/agreement-templates/${editingId}`, payload);
    } else {
      await api.post('/agreement-templates', payload);
    }

    setOpen(false);
    editorForm.resetFields();
    loadTemplates();
  };

  const addField = () => {
    const draft = fieldDraft;
    const newField = makeField({
      label: draft.label || 'New Field',
      key: draft.key || `field_${Date.now()}`,
      type: draft.type || 'text',
      required: draft.required || false,
      section: draft.section || 'basic',
      order: (selectedTemplate?.fields?.length || 0) + 1,
    });

    const nextFields = [...(selectedTemplate?.fields || []), newField]
      .map((field, index) => ({ ...field, order: index + 1 }));

    const nextTemplate = {
      ...selectedTemplate,
      fields: nextFields,
    };

    if (selectedTemplate?._id) {
      api.put(`/agreement-templates/${selectedTemplate._id}`, nextTemplate).then(() => loadTemplates());
    }
    setFieldDraft(makeField());
    fieldForm.resetFields();
  };

  const updateFieldOrder = async (index, direction) => {
    if (!selectedTemplate?._id) return;
    const currentFields = [...(selectedTemplate.fields || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentFields.length) return;

    const swapped = [...currentFields];
    [swapped[index], swapped[targetIndex]] = [swapped[targetIndex], swapped[index]];
    const updated = swapped.map((field, idx) => ({ ...field, order: idx + 1 }));

    await api.put(`/agreement-templates/${selectedTemplate._id}`, { ...selectedTemplate, fields: updated });
    loadTemplates();
  };

  const deleteField = async (fieldKey) => {
    if (!selectedTemplate?._id) return;
    const nextFields = (selectedTemplate.fields || [])
      .filter((field) => field.key !== fieldKey)
      .map((field, index) => ({ ...field, order: index + 1 }));

    await api.put(`/agreement-templates/${selectedTemplate._id}`, { ...selectedTemplate, fields: nextFields });
    loadTemplates();
  };

  const handlePreviewChange = (fieldKey, value) => {
    setPreviewValues((current) => ({
      ...current,
      [fieldKey]: value,
    }));
  };

  const handleDownloadContract = async () => {
    if (!selectedTemplate) return;

    const response = await api.post(
      '/reports/agreement-contract',
      {
        templateId: selectedTemplate._id,
        templateName: selectedTemplate.name,
        values: previewValues,
      },
      { responseType: 'blob' }
    );

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(selectedTemplate.name || 'agreement').replace(/\s+/g, '-').toLowerCase()}.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card
      title={<Title level={4}>Agreement Builder</Title>}
      extra={
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>New Template</Button>
          {selectedTemplate && (
            <Button type="default" icon={<DownloadOutlined />} onClick={handleDownloadContract}>Generate Contract PDF</Button>
          )}
        </Space>
      }
    >
      <Row gutter={16}>
        <Col span={10}>
          <Table
            rowKey="_id"
            dataSource={templates}
            pagination={false}
            onRow={(record) => ({ onClick: () => setSelectedTemplateId(record._id) })}
            columns={[
              { title: 'Template', dataIndex: 'name' },
              { title: 'Type', dataIndex: 'agreementType' },
              { title: 'Status', dataIndex: 'status', render: (value) => <Tag color="blue">{value}</Tag> },
              {
                title: 'Action',
                render: (_, record) => (
                  <Button size="small" onClick={() => openEditModal(record)}>Edit</Button>
                ),
              },
            ]}
          />
        </Col>

        <Col span={14}>
          {selectedTemplate ? (
            <>
              <div style={{ marginBottom: 16 }}>
                <Title level={4}>{selectedTemplate.name}</Title>
                <Text type="secondary">
                  {selectedTemplate.agreementType} · {selectedTemplate.constructionType}
                </Text>
              </div>

              <Card size="small" title="Live Agreement Preview">
                {sortedFields.map((field) => (
                  <div key={field.key} style={{ marginBottom: 16 }}>
                    <Text strong>{field.label}</Text>
                    {field.type === 'textarea' ? (
                      <Input.TextArea
                        rows={4}
                        value={previewValues[field.key] || buildSampleValue(field)}
                        onChange={(e) => handlePreviewChange(field.key, e.target.value)}
                        style={{ marginTop: 8 }}
                      />
                    ) : field.type === 'select' ? (
                      <Select
                        value={previewValues[field.key] || buildSampleValue(field)}
                        options={[{ value: 'Option A', label: 'Option A' }, { value: 'Option B', label: 'Option B' }]}
                        style={{ width: '100%', marginTop: 8 }}
                        onChange={(value) => handlePreviewChange(field.key, value)}
                      />
                    ) : (
                      <Input
                        value={previewValues[field.key] || buildSampleValue(field)}
                        onChange={(e) => handlePreviewChange(field.key, e.target.value)}
                        style={{ marginTop: 8 }}
                      />
                    )}
                  </div>
                ))}
              </Card>

              <Divider />

              <Card size="small" title="Field Editor">
                <Form form={fieldForm} layout="vertical" onFinish={addField}>
                  <Row gutter={12}>
                    <Col span={8}>
                      <Form.Item name="label" label="Label" rules={[{ required: true }]}>
                        <Input value={fieldDraft.label} onChange={(e) => setFieldDraft((current) => ({ ...current, label: e.target.value }))} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="key" label="Key" rules={[{ required: true }]}>
                        <Input value={fieldDraft.key} onChange={(e) => setFieldDraft((current) => ({ ...current, key: e.target.value }))} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="type" label="Type" initialValue="text">
                        <Select
                          options={typeOptions}
                          value={fieldDraft.type}
                          onChange={(value) => setFieldDraft((current) => ({ ...current, type: value }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="section" label="Section" initialValue="basic">
                        <Select
                          options={sectionOptions}
                          value={fieldDraft.section}
                          onChange={(value) => setFieldDraft((current) => ({ ...current, section: value }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="required" label="Required" valuePropName="checked" initialValue={false}>
                        <Select
                          options={[{ value: true, label: 'Yes' }, { value: false, label: 'No' }]}
                          value={fieldDraft.required}
                          onChange={(value) => setFieldDraft((current) => ({ ...current, required: value }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <div style={{ marginTop: 31 }}>
                        <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>Add Field</Button>
                      </div>
                    </Col>
                  </Row>
                </Form>

                <Divider />

                <Table
                  size="small"
                  pagination={false}
                  rowKey="key"
                  dataSource={sortedFields}
                  columns={[
                    { title: 'Order', dataIndex: 'order' },
                    { title: 'Label', dataIndex: 'label' },
                    { title: 'Type', dataIndex: 'type' },
                    { title: 'Section', dataIndex: 'section' },
                    { title: 'Required', render: (_, record) => (record.required ? 'Yes' : 'No') },
                    {
                      title: 'Move',
                      render: (_, record, index) => (
                        <Space>
                          <Button size="small" icon={<ArrowUpOutlined />} onClick={() => updateFieldOrder(index, 'up')} />
                          <Button size="small" icon={<ArrowDownOutlined />} onClick={() => updateFieldOrder(index, 'down')} />
                          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => deleteField(record.key)} />
                        </Space>
                      ),
                    },
                  ]}
                />
              </Card>
            </>
          ) : (
            <Card><Text type="secondary">No template selected.</Text></Card>
          )}
        </Col>
      </Row>

      <Modal open={open} title={editingId ? 'Edit Agreement Template' : 'Create Agreement Template'} width={780} onCancel={() => setOpen(false)} footer={null}>
        <Form form={editorForm} layout="vertical" onFinish={saveTemplate}>
          <Form.Item name="name" label="Template Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="agreementType" label="Agreement Type" initialValue="Project Agreement">
                <Select options={[{ value: 'Project Agreement', label: 'Project Agreement' }, { value: 'Contractor Agreement', label: 'Contractor Agreement' }]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="constructionType" label="Construction Type" initialValue="Labour Only">
                <Select options={[{ value: 'Labour Only', label: 'Labour Only' }, { value: 'Labour + Material', label: 'Labour + Material' }, { value: 'Material Supply Only', label: 'Material Supply Only' }, { value: 'Specific Work / Trade Contract', label: 'Specific Work / Trade Contract' }, { value: 'Rate-based Contract', label: 'Rate-based Contract' }]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="fields" initialValue={defaultFields}>
            <Input hidden />
          </Form.Item>
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Template</Button>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
