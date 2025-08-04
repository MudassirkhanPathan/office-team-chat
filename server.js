const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const connectDB = require("./config/db");
const chatController = require("./controllers/chatController");

// ===== Connect to DB =====
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ===== Multer File Upload =====
const uploadFolder = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

app.post("/upload", upload.single("file"), (req, res) => {
  res.json({ filePath: `/uploads/${req.file.filename}` });
});

app.use(express.static(path.join(__dirname, "public")));

// ===== Socket.io =====
io.on("connection", (socket) => {
  chatController(io, socket);
});

// ===== Start Server =====
server.listen(5000, () =>
  console.log("Server running on http://localhost:5000")
);
