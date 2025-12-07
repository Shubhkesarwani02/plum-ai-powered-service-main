/**
 * Extract Routes
 */

const express = require('express');
const multer = require('multer');
const { extractFromRequest } = require('../controllers/extract.controller');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: (process.env.MAX_FILE_SIZE_MB || 10) * 1024 * 1024, // Default 10MB
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
    cb(null, true);
  },
});

// POST /extract - Main extraction endpoint
router.post('/extract', upload.single('file'), extractFromRequest);

module.exports = router;
