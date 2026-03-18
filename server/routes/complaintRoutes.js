const express = require("express");
const router = express.Router();
const upload = require("../config/multer");

const {
  createComplaint,
  getMyComplaints,
  trackComplaintById,
  getAllComplaints,
  updateComplaintStatus,
  editComplaint,
  getComplaintMessages,
  sendComplaintMessage,
  getPatternSummary,
} = require("../controllers/complaintController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// user routes
router.post("/", protect, upload.single("evidence"), createComplaint);
router.get("/my", protect, getMyComplaints);
router.get("/track/:trackingId", trackComplaintById);
router.put("/edit/:id", protect, editComplaint);

// complaint messaging
router.get("/:id/messages", protect, getComplaintMessages);
router.post("/:id/messages", protect, sendComplaintMessage);

// admin routes
router.get("/patterns/summary", protect, adminOnly, getPatternSummary);
router.get("/", protect, adminOnly, getAllComplaints);
router.put("/:id", protect, adminOnly, updateComplaintStatus);

module.exports = router;