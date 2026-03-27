import express from "express";
import {
  createMeeting,
  updateMeetingStatus,
  getMyMeetings
} from "../controllers/meetingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Create meeting (Investor)
router.post("/create", protect, createMeeting);

// ✅ Get my meetings (Investor + Entrepreneur)
router.get("/my", protect, getMyMeetings);

// ✅ Update meeting status (Entrepreneur)
router.put("/:id/status", protect, updateMeetingStatus);

export default router;