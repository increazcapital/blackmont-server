const multer = require("multer");
const path = require("path");
const fs = require("fs");

const careerResumesUploadDir = path.join(__dirname, "../uploads/career-resumes");

try {
  if (!fs.existsSync(careerResumesUploadDir)) {
    fs.mkdirSync(careerResumesUploadDir, { recursive: true });
  }
} catch (error) {
  console.warn(
    "Could not create uploads directory:",
    careerResumesUploadDir,
    error.message
  );
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, careerResumesUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "career-resume-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".pdf", ".doc", ".docx"];
  const fileExtension = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, DOC, and DOCX resume files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;
