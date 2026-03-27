import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  title: String,
  date: Date,
  time: String,

  investor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  entrepreneur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending"
  }

}, { timestamps: true });

export default mongoose.model("Meeting", meetingSchema);