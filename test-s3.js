
//file for testing purpose just to check if S3 is connected successfully or not.
//run this command in terminal - node test-s3.js
require("dotenv").config();

const { HeadBucketCommand } = require("@aws-sdk/client-s3");
const s3 = require("./config/s3");

async function testS3Connection() {
  try {
    await s3.send(
      new HeadBucketCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
      })
    );

    console.log("Successfully connected to S3!");
  } catch (error) {
    console.error("S3 connection failed:", error);
  }
}

testS3Connection();