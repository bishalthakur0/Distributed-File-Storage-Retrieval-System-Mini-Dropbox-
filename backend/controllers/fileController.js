const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const pool = require('../config/db');
const chunkService = require('../storage/chunkService');

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/'); // Temporary upload directory
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage });

exports.upload = upload;

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'No file uploaded' });
    }

    const { originalname, size, path: tempPath } = req.file;
    const fileHash = crypto.createHash('sha256').update(fs.readFileSync(tempPath)).digest('hex');
    const fileId = `${fileHash}-${Date.now()}`;

    // Process file for chunking and store metadata
    await chunkService.processFileForChunks(tempPath, fileId, req.user.id); // Assuming req.user.id is available from authMiddleware

    // Store file metadata in the database
    await pool.query(
      'INSERT INTO files (file_id, user_id, name, size, hash) VALUES ($1, $2, $3, $4, $5)',
      [fileId, req.user.id, originalname, size, fileHash]
    );

    // Remove temporary file
    fs.unlinkSync(tempPath);

    res.status(200).json({ msg: 'File uploaded successfully', file: { fileId, originalname, size, fileHash } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    // Fetch file metadata
    const fileResult = await pool.query('SELECT name FROM files WHERE file_id = $1 AND user_id = $2', [fileId, req.user.id]);
    if (fileResult.rows.length === 0) {
      return res.status(404).json({ msg: 'File not found or unauthorized' });
    }
    const fileName = fileResult.rows[0].name;

    const outputPath = path.join(__dirname, '../uploads', fileName); // Temporary path for reconstructed file
    await chunkService.reconstructFileFromChunks(fileId, outputPath);

    res.download(outputPath, fileName, (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        res.status(500).json({ error: 'Server error during download' });
      } else {
        fs.unlinkSync(outputPath); // Clean up reconstructed file
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    // Verify file ownership before deletion
    const fileResult = await pool.query('SELECT user_id FROM files WHERE file_id = $1', [fileId]);
    if (fileResult.rows.length === 0 || fileResult.rows[0].user_id !== req.user.id) {
      return res.status(404).json({ msg: 'File not found or unauthorized' });
    }

    // Delete chunk metadata
    await pool.query('DELETE FROM chunks WHERE file_id = $1', [fileId]);

    // Delete file metadata
    await pool.query('DELETE FROM files WHERE file_id = $1', [fileId]);

    res.status(200).json({ msg: `File ${fileId} and its chunks deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};