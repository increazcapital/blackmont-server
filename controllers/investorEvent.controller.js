const InvestorEvent = require("../models/investorEvent.model");
const { streamFromGridFS } = require("../utils/gridfs");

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

    if (!event || !event.gridfsFileId) {
      return res.status(404).json({ success: false, message: "Presentation not found" });
    }

    const downloadName = (event.fileName || "presentation").trim()
      .replace(/[\r\n]/g, "")
      .replace(/[\\/:*?"<>|]/g, "_");

    return await streamFromGridFS(event.gridfsFileId, downloadName, res, false);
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
