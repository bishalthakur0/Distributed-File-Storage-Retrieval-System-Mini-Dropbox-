const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const authMiddleware = require('../middleware/authMiddleware');

// Route for file upload
router.post('/upload', authMiddleware, fileController.upload.single('file'), fileController.uploadFile);

// Route for file download
router.get('/:fileId', authMiddleware, fileController.downloadFile);

// Route for file deletion
router.delete('/:fileId', authMiddleware, fileController.deleteFile);

module.exports = router;