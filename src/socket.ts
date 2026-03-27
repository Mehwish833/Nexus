import { io } from "socket.io-client";

// 🔐 Get token (from cookie OR localStorage fallback)
const token = localStorage.getItem("token");

const socket = io("http://localhost:5000", {
  autoConnect: false, // ✅ connect manually
  transports: ["websocket"],

  auth: {
    token: token
  }
});

// 🔥 Connect manually when needed
export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};

// 🔥 Disconnect helper
export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

export default socket;