const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json()); // Enable JSON body parsing

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

let rooms = {};
let users = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // JOIN ROOM
  socket.on("join_room", ({ roomId, username }) => {
    socket.join(roomId);
    users[socket.id] = { username, roomId };

    if (!rooms[roomId]) rooms[roomId] = "";

    // send existing code
    socket.emit("receive_code", rooms[roomId]);

    // notify others
    socket.to(roomId).emit("user_joined", username);

    // notify everyone in room about the current users
    const roomUsers = Object.values(users)
      .filter((u) => u.roomId === roomId)
      .map((u) => u.username);
    io.to(roomId).emit("room_users", roomUsers);

    console.log(`${username} joined ${roomId}`);
  });

  // CODE SYNC
  socket.on("send_code", ({ roomId, code }) => {
    rooms[roomId] = code;
    socket.to(roomId).emit("receive_code", code);
  });

  // CHAT
  socket.on("send_message", ({ roomId, message, username }) => {
    io.to(roomId).emit("receive_message", {
      message,
      username,
      time: new Date().toLocaleTimeString(),
    });
  });

  // CURSOR TRACKING
  socket.on("cursor_move", ({ roomId, cursor, username }) => {
    socket.to(roomId).emit("receive_cursor", {
      cursor,
      username,
    });
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    const user = users[socket.id];
    if (user) {
      socket.to(user.roomId).emit("user_left", user.username);
      delete users[socket.id];
      
      const roomUsers = Object.values(users)
        .filter((u) => u.roomId === user.roomId)
        .map((u) => u.username);
      io.to(user.roomId).emit("room_users", roomUsers);
    }
    console.log("User disconnected:", socket.id);
  });
});

app.post("/execute", (req, res) => {
  const { language, code } = req.body;
  if (!code) return res.json({ run: { output: "No code provided" } });

  const tempDir = path.join(__dirname, "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  const fileId = Date.now();
  let filePath = "";
  let command = "";

  try {
    if (language === "javascript") {
      filePath = path.join(tempDir, `script_${fileId}.js`);
      fs.writeFileSync(filePath, code);
      command = `node ${filePath}`;
    } else if (language === "python") {
      filePath = path.join(tempDir, `script_${fileId}.py`);
      fs.writeFileSync(filePath, code);
      command = `python ${filePath}`;
    } else if (language === "java") {
      filePath = path.join(tempDir, `Main.java`);
      fs.writeFileSync(filePath, code);
      command = `java ${filePath}`;
    } else if (language === "cpp" || language === "c++") {
      filePath = path.join(tempDir, `src_${fileId}.cpp`);
      const outPath = path.join(tempDir, `out_${fileId}.exe`);
      fs.writeFileSync(filePath, code);
      command = `g++ ${filePath} -o ${outPath} && ${outPath}`;
    } else {
      return res.json({ run: { output: `Language ${language} not supported locally.` } });
    }

    const output = execSync(command, { encoding: "utf-8", stdio: "pipe", timeout: 10000 });
    res.json({ run: { output } });
  } catch (error) {
    const errorOutput = error.stderr || error.stdout || error.message;
    res.json({ run: { output: errorOutput } });
  } finally {
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      if (language === "cpp") {
        const outPath = path.join(tempDir, `out_${fileId}.exe`);
        if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
      }
    } catch(e) {}
  }
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});