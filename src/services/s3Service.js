/*
Postman ( Sends image using image field ) → Multer (uploadMiddleware.js) ( Validates image and creates Buffer ) →
fileRoute.js ( Calls uploadToS3(req.file)) → s3Service.js ( Sends PutObjectCommand) →
Amazon S3 ( Stores your image )
*/

const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3 = require('../../config/s3');

/*
With memory storage, Multer provides these properties in req.file:
- req.file.buffer – actual image data.
- req.file.originalname – original filename.
- req.file.mimetype – image content type.
- req.file.size – file size in bytes. */

const uploadToS3 = async (file) => {
  const key = `uploads/${Date.now()}-${file.originalname}`;

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  await s3.send(command);

  return key;
};
//The signed URL is not stored in PostgreSQL. We store the S3 key, then generate a fresh signed URL whenever the frontend needs to display the image.
// to generate pre-signed URL.
const getS3SignedUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
  });

  const url = await getSignedUrl(s3, command, {
    expiresIn: 900, // 15 minutes
  });

  return url;
};

const deleteFromS3 = async (key) => {
  if (!key) return;

  const command = new DeleteObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key
  });

  await s3.send(command);
};

module.exports = { uploadToS3, getS3SignedUrl, deleteFromS3 };
