import { useState } from 'react';
import { Button, Card, Form, Input, message, Upload, Typography } from 'antd';
import api from '../api.js';

const { Title } = Typography;

export default function UploadDocuments() {
  const [fileName, setFileName] = useState('');
  const [uploadUrl, setUploadUrl] = useState('');

  const handleGetPresign = async () => {
    const inputName = document.getElementById('file-upload-name')?.value || 'demo-file.pdf';
    const response = await api.post('/s3/presign', { fileName: inputName, fileType: 'application/pdf', projectId: 'demo-project' });
    setFileName(inputName);
    setUploadUrl(response.data.uploadUrl);
    message.success('Presigned upload URL generated');
  };

  return (
    <Card title={<Title level={4}>Document Upload</Title>}>
      <Form layout="vertical">
        <Form.Item label="File Name">
          <Input id="file-upload-name" defaultValue="project-report.pdf" />
        </Form.Item>
        <Button type="primary" onClick={handleGetPresign}>Generate Upload URL</Button>
      </Form>

      <div style={{ marginTop: 24, display: 'grid', gap: 12 }}>
        <div><strong>File:</strong> {fileName || 'Not selected'}</div>
        <div><strong>Upload URL:</strong> {uploadUrl || 'Not generated yet'}</div>
        <Upload beforeUpload={() => false} multiple={false}>
          <Button>Choose File</Button>
        </Upload>
      </div>
    </Card>
  );
}
