import { Router } from 'express';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const router = Router();

const getClient = () => {
  const region = process.env.AWS_REGION || 'ap-south-1';
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    return null;
  }

  return new S3Client({
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
};

router.post('/presign', async (req, res) => {
  const { fileName, fileType, projectId = 'demo-project' } = req.body || {};

  if (!fileName || !fileType) {
    return res.status(400).json({ message: 'fileName and fileType are required' });
  }

  const client = getClient();
  const bucket = process.env.AWS_S3_BUCKET || 'build-vihar-demo';
  const key = `uploads/${projectId}/${Date.now()}-${fileName}`;

  if (!client) {
    return res.json({
      key,
      uploadUrl: `https://${bucket}.s3.amazonaws.com/${key}`,
      fileUrl: `https://${bucket}.s3.amazonaws.com/${key}`,
      message: 'AWS credentials missing. Using placeholder S3 URL.',
    });
  }

  try {
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: fileType,
      ACL: 'public-read',
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 3600 });
    return res.json({
      key,
      uploadUrl,
      fileUrl: `https://${bucket}.s3.amazonaws.com/${key}`,
      message: 'S3 presigned URL generated',
    });
  } catch (error) {
    console.error('S3 presign failed:', error);
    return res.status(500).json({ message: 'S3 presign failed', error: error.message });
  }
});

export default router;
