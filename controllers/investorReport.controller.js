const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const InvestorReport = require("../models/investorReport.model");

const DEFAULT_REPORTS = [
  {
    categoryTag: "QUARTERLY",
    reportTitle: "Quarterly Capital Perspective",
    date: "APRIL 2026",
    downloadButtonLabel: "Download PDF",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/quarterly-capital-perspective.pdf",
    isPublished: true,
    order: 1,
  },
  {
    categoryTag: "INSIGHT",
    reportTitle: "Custody & Stewardship Review",
    date: "MAY 2026",
    downloadButtonLabel: "Download PDF",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/custody-stewardship-review.pdf",
    isPublished: true,
    order: 2,
  },
  {
    categoryTag: "COMMENTARY",
    reportTitle: "Physical Gold Strategy Commentary",
    date: "JUNE 2026",
    downloadButtonLabel: "Download PDF",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/physical-gold-strategy-commentary.pdf",
    isPublished: true,
    order: 3,
  },
];

const SORT_ORDER = { order: 1, createdAt: -1 };
const investorReportsUploadDir = path.join(__dirname, "../uploads/investor-reports");

function isValidReportId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function getStoredFileName(fileUrl) {
  if (!fileUrl) return "";

  try {
    return path.basename(new URL(fileUrl).pathname);
  } catch {
    const marker = "/uploads/investor-reports/";
    const markerIndex = fileUrl.indexOf(marker);
    return path.basename(markerIndex >= 0 ? fileUrl.slice(markerIndex + marker.length) : fileUrl);
  }
}

function encodeHeaderValue(value) {
  return encodeURIComponent(value)
    .replace(/['()]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/\*/g, "%2A");
}

function getSafeDownloadName(fileName, storedFileName) {
  const name = (fileName || storedFileName || "report").trim();
  return name.replace(/[\r\n]/g, "").replace(/[\\/:*?"<>|]/g, "_");
}

function setInlineFileNameHeader(res, fileName) {
  const fallbackName = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${fallbackName}"; filename*=UTF-8''${encodeHeaderValue(fileName)}`
  );
}

async function seedDefaultReports() {
  const count = await InvestorReport.countDocuments();

  if (count === 0) {
    await InvestorReport.insertMany(DEFAULT_REPORTS);
  }
}

async function getInvestorReports(req, res) {
  try {
    await seedDefaultReports();

    const data = await InvestorReport.find({ isPublished: true }).sort(SORT_ORDER);

    res.status(200).json({
      success: true,
      message: "Investor reports fetched successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch investor reports",
      error: error.message,
    });
  }
}

async function getSingleInvestorReport(req, res) {
  try {
    await seedDefaultReports();

    if (!isValidReportId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Investor report not found",
        data: null,
      });
    }

    const data = await InvestorReport.findOne({
      _id: req.params.id,
      isPublished: true,
    });

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Investor report not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Investor report fetched successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch investor report",
      error: error.message,
    });
  }
}

async function downloadInvestorReport(req, res) {
  try {
    if (!isValidReportId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Investor report not found",
        data: null,
      });
    }

    const report = await InvestorReport.findOne({
      _id: req.params.id,
      isPublished: true,
      fileSource: "uploadFile",
    });

    if (!report || !report.uploadedFileUrl) {
      return res.status(404).json({
        success: false,
        message: "Investor report file not found",
        data: null,
      });
    }

    const storedFileName = getStoredFileName(report.uploadedFileUrl);
    const filePath = path.resolve(investorReportsUploadDir, storedFileName);
    const uploadRoot = path.resolve(investorReportsUploadDir);

    if (!filePath.startsWith(uploadRoot + path.sep) || !fs.existsSync(filePath)) {
      // Fallback: If physical file is missing on Vercel, try to redirect to externalUrl
      if (report.externalUrl) {
        return res.redirect(report.externalUrl);
      }
      
      return res.status(404).json({
        success: false,
        message: "Investor report file not found on server. Please use an external link in the CMS.",
        data: null,
      });
    }

    setInlineFileNameHeader(res, getSafeDownloadName(report.fileName, storedFileName));
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to download investor report",
      error: error.message,
    });
  }
}

module.exports = {
  getInvestorReports,
  getSingleInvestorReport,
  downloadInvestorReport,
};
