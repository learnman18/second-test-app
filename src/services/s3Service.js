/*
Postman ( Sends image using image field ) → Multer (uploadMiddleware.js) ( Validates image and creates Buffer ) →
fileRoute.js ( Calls uploadToS3(req.file)) → s3Service.js ( Sends PutObjectCommand) →
Amazon S3 ( Stores your image )
*/

const { PutObjectCommand } = require('@aws-sdk/client-s3');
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

module.exports = { uploadToS3 };
