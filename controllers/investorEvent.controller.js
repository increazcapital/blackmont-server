const fs = require("fs");
const path = require("path");
const InvestorEvent = require("../models/investorEvent.model");

const investorEventsUploadDir = path.join(__dirname, "../uploads/investor-events");

const getStoredFileName = (fileUrl) => {
  if (!fileUrl) return "";

  try {
    return path.basename(new URL(fileUrl).pathname);
  } catch {
    const marker = "/uploads/investor-events/";
    const markerIndex = fileUrl.indexOf(marker);
    return path.basename(markerIndex >= 0 ? fileUrl.slice(markerIndex + marker.length) : fileUrl);
  }
};

const encodeHeaderValue = (value) =>
  encodeURIComponent(value)
    .replace(/['()]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/\*/g, "%2A");

const getSafeDownloadName = (fileName, storedFileName) => {
  const name = (fileName || storedFileName || "presentation").trim();
  return name.replace(/[\r\n]/g, "").replace(/[\\/:*?"<>|]/g, "_");
};

const setInlineFileNameHeader = (res, fileName) => {
  const fallbackName = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${fallbackName}"; filename*=UTF-8''${encodeHeaderValue(fileName)}`
  );
};

const getInvestorEvents = async (req, res) => {
  try {
    const events = await InvestorEvent.find({ isPublished: true }).sort({ order: 1, createdAt: -1 });
    res.status(200).json({ success: true, message: "Events fetched successfully", data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch events", error: error.message });
  }
};

const getSingleInvestorEvent = async (req, res) => {
  try {
    const event = await InvestorEvent.findOne({ _id: req.params.id, isPublished: true });
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.status(200).json({ success: true, message: "Event fetched successfully", data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch event", error: error.message });
  }
};

const viewInvestorEventPresentation = async (req, res) => {
  try {
    const event = await InvestorEvent.findOne({
      _id: req.params.id,
      isPublished: true,
      fileSource: "uploadFile",
    });

    if (!event || !event.uploadedFileUrl) {
      return res.status(404).json({ success: false, message: "Presentation not found" });
    }

    const storedFileName = getStoredFileName(event.uploadedFileUrl);
    const filePath = path.resolve(investorEventsUploadDir, storedFileName);
    const uploadRoot = path.resolve(investorEventsUploadDir);

    if (!filePath.startsWith(uploadRoot + path.sep) || !fs.existsSync(filePath)) {
      // Fallback: If physical file is missing on Vercel, try to redirect to externalUrl
      if (event.externalUrl) {
        return res.redirect(event.externalUrl);
      }
      return res.status(404).json({ success: false, message: "Presentation file not found on server. Please use an external link in the CMS." });
    }

    setInlineFileNameHeader(res, getSafeDownloadName(event.fileName, storedFileName));
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to open presentation",
      error: error.message,
    });
  }
};

module.exports = {
  getInvestorEvents,
  getSingleInvestorEvent,
  viewInvestorEventPresentation
};
