/**
 * PDF Summarizer service.
 */
const path = require('path');
const fs = require('fs');
const db = require('../../config/database');
const { processJob } = require('./pdf.queue');
const config = require('../../config/env');

/**
 * Handle PDF upload — store file, create job, start processing.
 * @param {string} userId
 * @param {object} file - Multer file object
 * @param {string|null} caseId - Optional case reference
 */
async function uploadAndProcess(userId, file, caseId) {
  // Ensure upload directory exists
  const uploadDir = path.resolve(config.upload.dir);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Create job record in DB
  const result = await db.query(
    `INSERT INTO pdf_jobs (user_id, case_id, original_filename, file_path, status, progress)
     VALUES ($1, $2, $3, $4, 'processing', 0)
     RETURNING id, status, progress, created_at`,
    [userId, caseId || null, file.originalname, file.path]
  );

  const job = result.rows[0];

  // Start async processing
  processJob(
    job.id,
    // onProgress
    async (progress) => {
      try {
        await db.query(
          'UPDATE pdf_jobs SET progress = $1 WHERE id = $2',
          [progress, job.id]
        );
      } catch (err) {
        console.error(`Failed to update progress for job ${job.id}:`, err.message);
      }
    },
    // onComplete
    async (result) => {
      try {
        await db.query(
          `UPDATE pdf_jobs SET status = 'completed', progress = 100, result = $1 WHERE id = $2`,
          [JSON.stringify(result), job.id]
        );
      } catch (err) {
        console.error(`Failed to complete job ${job.id}:`, err.message);
      }
    },
    // onError
    async (error) => {
      try {
        await db.query(
          `UPDATE pdf_jobs SET status = 'failed', result = $1 WHERE id = $2`,
          [JSON.stringify({ error: error.message }), job.id]
        );
      } catch (err) {
        console.error(`Failed to mark job ${job.id} as failed:`, err.message);
      }
    }
  );

  return {
    jobId: job.id,
    status: job.status,
    progress: job.progress,
    createdAt: job.created_at,
  };
}

/**
 * Get job status and progress.
 * @param {string} jobId
 */
async function getStatus(jobId) {
  const result = await db.query(
    'SELECT id, status, progress, created_at, updated_at FROM pdf_jobs WHERE id = $1',
    [jobId]
  );

  if (result.rows.length === 0) {
    return { error: 'Job not found', statusCode: 404 };
  }

  const job = result.rows[0];
  return {
    jobId: job.id,
    status: job.status,
    progress: job.progress,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
  };
}

/**
 * Get completed job result.
 * @param {string} jobId
 */
async function getResult(jobId) {
  const result = await db.query(
    'SELECT id, status, progress, result, original_filename, created_at FROM pdf_jobs WHERE id = $1',
    [jobId]
  );

  if (result.rows.length === 0) {
    return { error: 'Job not found', statusCode: 404 };
  }

  const job = result.rows[0];

  if (job.status !== 'completed') {
    return {
      error: `Job is not completed yet. Current status: ${job.status} (${job.progress}%)`,
      statusCode: 202,
    };
  }

  return {
    jobId: job.id,
    originalFilename: job.original_filename,
    status: job.status,
    ...job.result,
    completedAt: job.created_at,
  };
}

module.exports = { uploadAndProcess, getStatus, getResult };
