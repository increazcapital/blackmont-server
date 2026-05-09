const InvestorEvent = require("../../models/investorEvent.model");
const { uploadToGridFS, deleteFromGridFS } = require("../../utils/gridfs");

const DEFAULT_EVENTS = [
  {
    categoryTag: "INVESTOR EVENT",
    eventTitle: "Global Bullion Outlook 2026",
    date: "MARCH 2026",
    buttonLabel: "View Presentation",
    description: "A forward-looking discussion on the evolving role of physical bullion within preservation-led capital strategies.",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/global-bullion-outlook-2026.pdf",
    status: "outlined",
    isPublished: true,
    order: 1
  },
  {
    categoryTag: "INVESTOR EVENT",
    eventTitle: "Institutional Gold Strategy Briefing",
    date: "JUNE 2026",
    buttonLabel: "View Presentation",
    description: "A focused presentation on governance, custody structures, and long-horizon physical gold positioning.",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/institutional-gold-strategy-briefing.pdf",
    status: "outlined",
    isPublished: true,
    order: 2
  },
  {
    categoryTag: "INVESTOR EVENT",
    eventTitle: "Annual Investor Dialogue",
    date: "SEPTEMBER 2026",
    buttonLabel: "View Presentation",
    description: "An annual engagement session designed to review stewardship priorities, operating themes, and strategic outlook.",
    fileSource: "externalUrl",
    externalUrl: "https://example.com/annual-investor-dialogue.pdf",
    status: "outlined",
    isPublished: true,
    order: 3
  }
];

const hasText = (value) => String(value || "").trim().length > 0;

const parsePublished = (value, fallback = true) => {
  if (value === undefined) return fallback;
  return !(value === "false" || value === false);
};

const getInvestorEventsAdmin = async (req, res) => {
  try {
    const count = await InvestorEvent.countDocuments();
    if (count === 0) {
      await InvestorEvent.insertMany(DEFAULT_EVENTS);
    }

    const events = await InvestorEvent.find().sort({ order: 1, createdAt: -1 });
    res.status(200).json({ success: true, message: "Events fetched successfully", data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch events", error: error.message });
  }
};

const getSingleInvestorEventAdmin = async (req, res) => {
  try {
    const event = await InvestorEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.status(200).json({ success: true, message: "Event fetched successfully", data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch event", error: error.message });
  }
};

const createInvestorEvent = async (req, res) => {
  try {
    const {
      categoryTag,
      eventTitle,
      date,
      buttonLabel,
      description,
      fileSource,
      externalUrl,
      status,
      isPublished,
      order
    } = req.body;

    const safeCategoryTag = hasText(categoryTag) ? categoryTag.trim() : "INVESTOR EVENT";
    const safeEventTitle = hasText(eventTitle) ? eventTitle.trim() : "Untitled Event";
    const safeDescription = hasText(description)
      ? description.trim()
      : "Draft investor event description.";
    const eventIsComplete =
      hasText(categoryTag) && hasText(eventTitle) && hasText(description);

    let uploadedFileUrl = "";
    let fileName = "";
    let fileSize = "";
    let gridfsFileId = "";
    let fileMimeType = "";

    if (fileSource === "uploadFile" && req.file) {
      gridfsFileId = await uploadToGridFS(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { category: "investor-event" }
      );
      uploadedFileUrl = req.file.originalname;
      fileName = req.file.originalname;
      fileSize = `${(req.file.size / 1024).toFixed(1)} KB`;
      fileMimeType = req.file.mimetype;
    }

    const newEvent = new InvestorEvent({
      categoryTag: safeCategoryTag,
      eventTitle: safeEventTitle,
      date: date || "",
      buttonLabel: buttonLabel || "View Presentation",
      description: safeDescription,
      fileSource: fileSource || "externalUrl",
      uploadedFileUrl,
      fileName,
      fileSize,
      gridfsFileId,
      fileMimeType,
      externalUrl: fileSource === "externalUrl" ? externalUrl : "",
      status: status || "outlined",
      isPublished: parsePublished(isPublished, eventIsComplete),
      order: parseInt(order, 10) || 0
    });

    await newEvent.save();
    res.status(201).json({ success: true, message: "Event created successfully", data: newEvent });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create event", error: error.message });
  }
};

const updateInvestorEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await InvestorEvent.findById(id);

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const oldGridfsFileId = event.gridfsFileId;
    const updates = { ...req.body };

    if (updates.isPublished !== undefined) {
      updates.isPublished = parsePublished(updates.isPublished, event.isPublished);
    }
    if (updates.order !== undefined) {
      updates.order = parseInt(updates.order, 10) || 0;
    }

    if (updates.categoryTag !== undefined && !hasText(updates.categoryTag)) {
      updates.categoryTag = event.categoryTag || "INVESTOR EVENT";
    }
    if (updates.eventTitle !== undefined && !hasText(updates.eventTitle)) {
      updates.eventTitle = event.eventTitle || "Untitled Event";
    }
    if (updates.description !== undefined && !hasText(updates.description)) {
      updates.description =
        event.description || "Draft investor event description.";
    }

    if (updates.fileSource === "uploadFile") {
      if (req.file) {
        const gridfsFileId = await uploadToGridFS(
          req.file.buffer,
          req.file.originalname,
          req.file.mimetype,
          { category: "investor-event" }
        );
        updates.gridfsFileId = gridfsFileId;
        updates.uploadedFileUrl = req.file.originalname;
        updates.fileName = req.file.originalname;
        updates.fileSize = `${(req.file.size / 1024).toFixed(1)} KB`;
        updates.fileMimeType = req.file.mimetype;
      } else if (req.body.removeFile === "true") {
        updates.uploadedFileUrl = "";
        updates.fileName = "";
        updates.fileSize = "";
        updates.gridfsFileId = "";
        updates.fileMimeType = "";
      }
      updates.externalUrl = "";
    } else if (updates.fileSource === "externalUrl") {
      updates.uploadedFileUrl = "";
      updates.fileName = "";
      updates.fileSize = "";
      updates.gridfsFileId = "";
      updates.fileMimeType = "";
    }

    const updatedEvent = await InvestorEvent.findByIdAndUpdate(id, updates, { new: true });

    // Clean up old GridFS file if it was replaced
    if (oldGridfsFileId && updatedEvent.gridfsFileId !== oldGridfsFileId) {
      await deleteFromGridFS(oldGridfsFileId);
    }

    res.status(200).json({ success: true, message: "Event updated successfully", data: updatedEvent });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update event", error: error.message });
  }
};

const deleteInvestorEvent = async (req, res) => {
  try {
    const event = await InvestorEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    // Delete GridFS file if exists
    if (event.gridfsFileId) {
      await deleteFromGridFS(event.gridfsFileId);
    }

    await InvestorEvent.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Event deleted successfully", data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete event", error: error.message });
  }
};

const toggleInvestorEventPublished = async (req, res) => {
  try {
    const event = await InvestorEvent.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    event.isPublished = req.body.isPublished !== undefined ? req.body.isPublished : !event.isPublished;
    await event.save();

    res.status(200).json({ success: true, message: "Event publish status updated successfully", data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update event status", error: error.message });
  }
};

module.exports = {
  getInvestorEventsAdmin,
  getSingleInvestorEventAdmin,
  createInvestorEvent,
  updateInvestorEvent,
  deleteInvestorEvent,
  toggleInvestorEventPublished
};
