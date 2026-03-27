import Meeting from "../models/Meeting.js";

// ✅ CREATE MEETING
export const createMeeting = async (req, res) => {
  try {
    const { title, date, time, entrepreneur } = req.body;

    if (!title || !date || !time || !entrepreneur) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (req.user.role !== "investor") {
      return res.status(403).json({ message: "Only investors can create meetings" });
    }

    if (req.user._id.toString() === entrepreneur) {
      return res.status(400).json({ message: "Cannot create meeting with yourself" });
    }

    // ⛔ Check time conflict
    const conflict = await Meeting.findOne({
      date,
      time,
      $or: [
        { investor: req.user._id },
        { entrepreneur }
      ]
    });

    if (conflict) {
      return res.status(400).json({ message: "Time slot already booked" });
    }

    const meeting = await Meeting.create({
      title,
      date,
      time,
      investor: req.user._id,
      entrepreneur,
      status: "pending"
    });

    res.status(201).json(meeting);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ✅ GET MY MEETINGS
export const getMyMeetings = async (req, res) => {
  try {
    const userId = req.user._id;

    const meetings = await Meeting.find({
      $or: [
        { investor: userId },
        { entrepreneur: userId }
      ]
    })
      .populate("investor", "name email")
      .populate("entrepreneur", "name email");

    res.json(meetings);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ✅ UPDATE MEETING STATUS
export const updateMeetingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // 🔥 Validate status
    const allowed = ["pending", "accepted", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    // 🔥 Only entrepreneur can update
    if (meeting.entrepreneur.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    meeting.status = status;
    await meeting.save();

    res.json({
      message: `Meeting ${status}`,
      meeting
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};