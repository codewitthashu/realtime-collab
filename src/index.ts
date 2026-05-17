import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, "../public")));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const PORT = process.env.PORT || 3000;
const rooms: Record<string, string> = {};

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("join-room", (roomName: string) => {
    socket.join(roomName);
    console.log(`${socket.id} joined room ${roomName}`);
    const content = rooms[roomName] || "";
    socket.emit("document-update", content);
    socket.to(roomName).emit("user-joined", socket.id);
    io.to(roomName).emit("user-count", io.sockets.adapter.rooms.get(roomName)?.size || 0);
  });

  socket.on("text-change", ({ roomName, text }: { roomName: string; text: string }) => {
    rooms[roomName] = text;
    socket.to(roomName).emit("document-update", text);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
    socket.rooms.forEach((room) => {
      if (room !== socket.id) {
        io.to(room).emit("user-count", io.sockets.adapter.rooms.get(room)?.size || 0);
      }
    });
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});