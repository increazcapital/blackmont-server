const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");
const { Readable } = require("stream");

let bucket = null;

/**
 * Get or create the GridFS bucket (lazy-init after mongoose connects).
 */
function getBucket() {
  if (bucket) return bucket;

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB connection not ready – cannot create GridFS bucket");
  }

  bucket = new GridFSBucket(db, { bucketName: "investorFiles" });
  return bucket;
}

/**
 * Upload a file buffer to GridFS.
 * @param {Buffer}  buffer       – file contents (from multer memoryStorage)
 * @param {string}  filename     – stored filename
 * @param {string}  contentType  – MIME type
 * @param {Object}  [metadata]   – optional extra metadata
 * @returns {Promise<string>}    – the ObjectId of the stored file (as string)
 */
async function uploadToGridFS(buffer, filename, contentType, metadata = {}) {
  const b = getBucket();

  return new Promise((resolve, reject) => {
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);

    const uploadStream = b.openUploadStream(filename, {
      contentType,
      metadata,
    });

    readable
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve(uploadStream.id.toString()));
  });
}

/**
 * Delete a file from GridFS by its ObjectId string.
 * Silently ignores if the file doesn't exist.
 */
async function deleteFromGridFS(fileIdStr) {
  if (!fileIdStr) return;

  try {
    const b = getBucket();
    const objectId = new mongoose.Types.ObjectId(fileIdStr);
    await b.delete(objectId);
  } catch (err) {
    // File may already be deleted or id invalid – ignore
    if (err.message && !err.message.includes("FileNotFound")) {
      console.warn("GridFS delete warning:", err.message);
    }
  }
}

/**
 * Stream a file from GridFS into an Express response.
 * Sets Content-Type and Content-Disposition headers.
 * @param {string}   fileIdStr   – ObjectId string
 * @param {string}   downloadName – user-facing filename
 * @param {Object}   res          – Express response
 * @param {boolean}  [inline]     – true = inline, false = attachment
 */
async function streamFromGridFS(fileIdStr, downloadName, res, inline = true) {
  const b = getBucket();
  const objectId = new mongoose.Types.ObjectId(fileIdStr);

  // Find the file metadata first
  const files = await b.find({ _id: objectId }).toArray();
  if (!files || files.length === 0) {
    return res.status(404).json({ success: false, message: "File not found" });
  }

  const file = files[0];
  const contentType = file.contentType || "application/octet-stream";
  const disposition = inline ? "inline" : "attachment";

  const safeName = (downloadName || file.filename || "file")
    .replace(/[\r\n]/g, "")
    .replace(/[\\/:*?"<>|]/g, "_");

  const fallbackName = safeName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  const encodedName = encodeURIComponent(safeName)
    .replace(/['()]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/\*/g, "%2A");

  res.set("Content-Type", contentType);
  res.set(
    "Content-Disposition",
    `${disposition}; filename="${fallbackName}"; filename*=UTF-8''${encodedName}`
  );

  const downloadStream = b.openDownloadStream(objectId);
  downloadStream.pipe(res);
}

module.exports = {
  getBucket,
  uploadToGridFS,
  deleteFromGridFS,
  streamFromGridFS,
};
