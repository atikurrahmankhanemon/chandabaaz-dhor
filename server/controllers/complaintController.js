const Evidence = require("../models/Evidence");
const Complaint = require("../models/Complaint");

const generateTrackingId = () => {
  return "CD-" + Date.now();
};

const createComplaint = async (req, res) => {
  try {
    const { type, location, incidentDate, description, anonymous, latitude, longitude } = req.body;

    if (!type || !location || !incidentDate || !description) {
      return res.status(400).json({
        success: false,
        message: "All complaint fields are required",
      });
    }

    const complaint = await Complaint.create({
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      user: req.user.id,
      trackingId: generateTrackingId(),
      type,
      location,
      incidentDate,
      description,
      anonymous: anonymous === "true" || anonymous === true,
    });

    if (req.file) {
      await Evidence.create({
        complaint: complaint._id,
        fileName: req.file.filename,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
      });
    }

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    console.error("createComplaint error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("getMyComplaints error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const trackComplaintById = async (req, res) => {
  try {
    let complaint = await Complaint.findOne({
      trackingId: req.params.trackingId,
    }).populate("user", "name email");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    if (complaint.anonymous) {
      complaint = complaint.toObject();
      complaint.user = "Anonymous";
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("trackComplaintById error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    const safeComplaints = complaints.map((complaint) => {
      const obj = complaint.toObject();
      if (obj.anonymous) {
        obj.user = "Anonymous";
      }
      return obj;
    });

    res.status(200).json({
      success: true,
      count: safeComplaints.length,
      complaints: safeComplaints,
    });
  } catch (error) {
    console.error("getAllComplaints error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status, priority, investigationNotes, closureRemarks } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    if (status) {
      complaint.status = status;

      if (
        status === "Under Review" ||
        status === "Resolved" ||
        status === "Rejected"
      ) {
        complaint.isLocked = true;
      }
    }

    if (priority) complaint.priority = priority;

    if (typeof investigationNotes !== "undefined") {
      complaint.investigationNotes = investigationNotes;
    }

    if (typeof closureRemarks !== "undefined") {
      complaint.closureRemarks = closureRemarks;
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    console.error("updateComplaintStatus error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const editComplaint = async (req, res) => {
  try {
    const { type, location, incidentDate, description, anonymous } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    if (complaint.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own complaint",
      });
    }

    if (complaint.isLocked || complaint.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Complaint cannot be edited after review starts",
      });
    }

    complaint.type = type || complaint.type;
    complaint.location = location || complaint.location;
    complaint.incidentDate = incidentDate || complaint.incidentDate;
    complaint.description = description || complaint.description;

    if (typeof anonymous !== "undefined") {
      complaint.anonymous = anonymous;
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    console.error("editComplaint error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getComplaintMessages = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      "messages.senderId",
      "name email role"
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    const isOwner = complaint.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view messages",
      });
    }

    res.status(200).json({
      success: true,
      messages: complaint.messages || [],
    });
  } catch (error) {
    console.error("getComplaintMessages error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const sendComplaintMessage = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message text is required",
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    const isOwner = complaint.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to send message",
      });
    }

    if (!complaint.messages) {
      complaint.messages = [];
    }

    complaint.messages.push({
      senderRole: req.user.role === "admin" ? "admin" : "user",
      senderId: req.user.id,
      text: text.trim(),
    });

    await complaint.save();

    res.status(200).json({
      success: true,
      message: "Message sent successfully",
      messages: complaint.messages,
    });
  } catch (error) {
    console.error("sendComplaintMessage error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getPatternSummary = async (req, res) => {
  try {
    const byLocation = await Complaint.aggregate([
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const byType = await Complaint.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const highPriorityAreas = await Complaint.aggregate([
      { $match: { priority: "High" } },
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      patterns: {
        byLocation,
        byType,
        highPriorityAreas,
      },
    });
  } catch (error) {
    console.error("getPatternSummary error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  trackComplaintById,
  getAllComplaints,
  updateComplaintStatus,
  editComplaint,
  getComplaintMessages,
  sendComplaintMessage,
  getPatternSummary,
};