/*
- S3Client: The AWS SDK client that lets your Node.js application communicate with Amazon S3.
- region: Tells AWS which region contains your bucket. In your case, it's ap-south-1 (Mumbai).
- module.exports: Makes this S3 client reusable across your application.
*/
require("dotenv").config();
const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
});

module.exports = s3;