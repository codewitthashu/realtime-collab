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
let documentContent = "";

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);
  socket.emit("document-update", documentContent);

  socket.on("text-change", (newText: string) => {
    documentContent = newText;
    socket.broadcast.emit("document-update", newText);
  });

  io.emit("user-count", io.engine.clientsCount);

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
    io.emit("user-count", io.engine.clientsCount);
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});