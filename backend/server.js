import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

// Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import meetingRoutes from "./routes/meetingRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

dotenv.config();

const app = express();


// ✅ Middlewares
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());


// ✅ Serve uploaded files (VERY IMPORTANT)
app.use("/uploads", express.static(path.resolve("uploads")));


// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/payment", paymentRoutes);


// ✅ Test route
app.get("/", (req, res) => {
  res.send("API running...");
});


// ✅ Create HTTP server
const server = http.createServer(app);


// ✅ Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true
  }
});


// 🔐 SOCKET AUTH
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Unauthorized: No token"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = decoded;

    next();

  } catch (error) {
    next(new Error("Unauthorized"));
  }
});


// 🔌 SOCKET EVENTS
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  console.log("User ID:", socket.user?.id);
  console.log("Role:", socket.user?.role);

  // 🏠 Join room
  socket.on("join-room", (roomId) => {
    if (!roomId) return;

    socket.join(roomId);

    console.log(`User ${socket.user?.id} joined room: ${roomId}`);

    socket.to(roomId).emit("user-joined", socket.id);
  });

  // 📤 Offer
  socket.on("offer", ({ roomId, offer }) => {
    socket.to(roomId).emit("offer", offer);
  });

  // 📤 Answer
  socket.on("answer", ({ roomId, answer }) => {
    socket.to(roomId).emit("answer", answer);
  });

  // ❄ ICE
  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", candidate);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});


// ✅ Connect DB → Start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");

    server.listen(5000, () => {
      console.log("Server running on port 5000 🚀");
    });
  })
  .catch((err) => {
    console.log("DB Error:", err);
  });