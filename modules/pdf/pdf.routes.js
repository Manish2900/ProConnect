/**
 * PDF module routes.
 */
const { Router } = require('express');
const multer = require('multer');
const path = require('path');
const config = require('../../config/env');
const controller = require('./pdf.controller');

// Configure multer for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(config.upload.dir));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `pdf-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSizeMb * 1024 * 1024,
  },
});

const router = Router();

// POST /pdf/upload — upload a PDF for analysis
router.post('/upload', upload.single('file'), controller.upload);

// GET /pdf/status/:id — check job progress
router.get('/status/:id', controller.getStatus);

// GET /pdf/result/:id — get analysis result
router.get('/result/:id', controller.getResult);

module.exports = router;
