const { getChatHistory, saveMessage } = require("../services/chatService");

const users = {}; // In-memory store

const chatController = (io, socket) => {
  socket.on("joinRoom", async ({ username, room }) => {
    users[socket.id] = { username, room };
    socket.join(room);

    const history = await getChatHistory(room);
    socket.emit("chatHistory", history);

    socket.to(room).emit("message", {
      user: "System",
      text: `${username} joined the room`,
      time: getTime(),
    });

    updateRoomUsers(io, room);
  });

  socket.on("typing", (isTyping) => {
    const user = users[socket.id];
    if (user) {
      socket.to(user.room).emit("displayTyping", {
        username: user.username,
        isTyping,
      });
    }
  });

  socket.on("chatMessage", async (msgData) => {
    const user = users[socket.id];
    if (user) {
      const message = await saveMessage({
        username: user.username,
        room: user.room,
        text: msgData.text || "",
        file: msgData.file || null,
        time: getTime(),
      });
      io.to(user.room).emit("message", message);
    }
  });

  socket.on("disconnect", () => {
    const user = users[socket.id];
    if (user) {
      socket.to(user.room).emit("message", {
        user: "System",
        text: `${user.username} left the room`,
        time: getTime(),
      });
      delete users[socket.id];
      updateRoomUsers(io, user.room);
    }
  });

  function updateRoomUsers(io, room) {
    const roomUsers = Object.values(users).filter((u) => u.room === room);
    io.to(room).emit("roomUsers", { users: roomUsers });
  }
};

function getTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

module.exports = chatController;
