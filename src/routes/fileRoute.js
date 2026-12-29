
const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { uploadToS3, getS3SignedUrl } = require('../services/s3Service');

router.post(
  '/upload',
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please upload an image',
        });
      }

      const key = await uploadToS3(req.file);
      const imageUrl = await getS3SignedUrl(key);

      res.status(200).json({
        message: 'File uploaded successfully to S3',
        key,
        imageUrl,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;




/*
//just for testing purpose. uploadMiddleware.js file, fileRoute.js file and uploads folder we have all of them are for testing.

const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');

router.post(
  '/upload',
  upload.single('image'),
  (req, res) => {
    console.log('file', req.file);

    res.status(200).json({
      message: 'File uploaded successfully',
      file: req.file,
    });
  }
);

module.exports = router;
*/