const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('../config/db');
const replicationService = require('./replicationService');

const CHUNK_SIZE = 1024 * 1024; // 1MB per chunk

exports.processFileForChunks = async (filePath, fileId, userId) => {
  return new Promise(async (resolve, reject) => {
    const fileStream = fs.createReadStream(filePath, { highWaterMark: CHUNK_SIZE });
    let chunkIndex = 0;
    const chunks = [];

    fileStream.on('data', async (chunk) => {
      const chunkHash = crypto.createHash('sha256').update(chunk).digest('hex');
      const chunkId = `${fileId}-${chunkIndex}`;

      chunks.push({
        chunkId,
        chunkHash,
        chunkSize: chunk.length,
        chunkIndex,
      });

      // In a real distributed system, this chunk would be sent to a storage node.
      // For now, we'll just simulate storage by logging and storing metadata.
      console.log(`Processing chunk ${chunkIndex} for file ${fileId}. Hash: ${chunkHash}`);

      // Store chunk metadata in the database
      try {
        await pool.query(
          'INSERT INTO chunks (chunk_id, file_id, chunk_index, chunk_hash, size, storage_node_id) VALUES ($1, $2, $3, $4, $5, $6)',
          [chunkId, fileId, chunkIndex, chunkHash, chunk.length, 'local_node_1'] // 'local_node_1' is a placeholder
        );
        // Replicate chunk to other nodes (simulated)
        await replicationService.replicateChunk(chunkId, 'local_node_2'); // Simulate replication to another node
      } catch (dbErr) {
        console.error('Error storing chunk metadata:', dbErr);
        fileStream.destroy(dbErr);
        return reject(dbErr);
      }

      chunkIndex++;
    });

    fileStream.on('end', () => {
      console.log(`Finished processing all chunks for file ${fileId}`);
      resolve(chunks);
    });

    fileStream.on('error', (err) => {
      console.error('Error reading file stream:', err);
      reject(err);
    });
  });
};

exports.reconstructFileFromChunks = async (fileId, outputPath) => {
  return new Promise(async (resolve, reject) => {
    try {
      const result = await pool.query(
        'SELECT chunk_id, chunk_index FROM chunks WHERE file_id = $1 ORDER BY chunk_index ASC',
        [fileId]
      );
      const chunkMetadata = result.rows;

      if (chunkMetadata.length === 0) {
        return reject(new Error('No chunks found for this file ID'));
      }

      const writeStream = fs.createWriteStream(outputPath);

      for (const chunk of chunkMetadata) {
        // In a real distributed system, this would involve fetching the chunk from a storage node.
        // For now, we'll simulate by creating dummy data and logging the replica information.
        const replicas = await replicationService.getChunkReplicas(chunk.chunk_id);
        console.log(`Fetching chunk ${chunk.chunk_id} from one of the replicas: ${replicas.join(', ')}`);
        const dummyChunkData = Buffer.from(`This is dummy data for chunk ${chunk.chunk_index} of file ${fileId}`);
        writeStream.write(dummyChunkData);
      }

      writeStream.end();

      writeStream.on('finish', () => {
        console.log(`File ${fileId} reconstructed to ${outputPath}`);
        resolve(outputPath);
      });

      writeStream.on('error', (err) => {
        console.error('Error writing reconstructed file:', err);
        reject(err);
      });

    } catch (dbErr) {
      console.error('Error fetching chunk metadata:', dbErr);
      reject(dbErr);
    }
  });
};