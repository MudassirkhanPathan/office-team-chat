const socket = io();
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");
const room = urlParams.get("room");

const chatMessages = document.getElementById("chat-messages");
const usersList = document.getElementById("users");
const typingDiv = document.getElementById("typing");
const msgInput = document.getElementById("msg");
const chatForm = document.getElementById("chat-form");
const fileInput = document.getElementById("file-input");
const emojiBtn = document.getElementById("emoji-btn");

document.getElementById("room-name").innerText = `Team: ${room}`;

// ===== JOIN ROOM =====
socket.emit("joinRoom", { username, room });

// ===== LOAD CHAT HISTORY =====
socket.on("chatHistory", (history) => {
  history.forEach((message) => {
    outputMessage(message, message.username === username);
  });
});

// ===== RECEIVE MESSAGES =====
socket.on("message", (message) => {
  outputMessage(message, message.username === username);
  chatMessages.scrollTop = chatMessages.scrollHeight;
});

// ===== UPDATE ONLINE USERS =====
socket.on("roomUsers", ({ users }) => {
  usersList.innerHTML = "";
  users.forEach((user) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="avatar">${user.username
      .charAt(0)
      .toUpperCase()}</span> ${user.username}`;
    usersList.appendChild(li);
  });
});

// ===== TYPING INDICATOR =====
let typingTimeout;
msgInput.addEventListener("input", () => {
  socket.emit("typing", msgInput.value.length > 0);
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("typing", false);
  }, 1000);
});

socket.on("displayTyping", ({ username: typingUser, isTyping }) => {
  if (isTyping) {
    typingDiv.innerText = `${typingUser} is typing...`;
  } else {
    typingDiv.innerText = "";
  }
});

// ===== SEND MESSAGE =====
chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = msgInput.value.trim();
  if (msg) {
    socket.emit("chatMessage", { text: msg });
    msgInput.value = "";
    socket.emit("typing", false);
  }
});

// ===== FILE UPLOAD =====
fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/upload", { method: "POST", body: formData });
  const data = await res.json();

  socket.emit("chatMessage", { file: data.filePath });
});

// ===== EMOJI SUPPORT =====
emojiBtn.addEventListener("click", () => {
  const picker = document.createElement("input");
  picker.type = "color"; // Simple trick for emoji picker replacement
  alert("For real emoji picker, integrate emoji-mart or emoji-picker-element");
});

// ===== OUTPUT MESSAGE FUNCTION =====
function outputMessage(message, isOwn) {
  const div = document.createElement("div");
  div.classList.add("message");
  if (isOwn) div.classList.add("own-message");

  let content = "";

  // Avatar
  content += `<span class="avatar">${message.username
    .charAt(0)
    .toUpperCase()}</span>`;

  // Message content
  content += `<div class="message-content">
                    <div class="message-header">
                        <strong>${message.username}</strong> <span class="time">[${message.time}]</span>
                    </div>`;

  // Text message
  if (message.text) {
    content += `<p>${message.text}</p>`;
  }

  // File message
  if (message.file) {
    const ext = message.file.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
      content += `<img src="${message.file}" class="chat-image" />`;
    } else {
      content += `<a href="${message.file}" target="_blank">📎 Download File</a>`;
    }
  }

  content += `</div>`;
  div.innerHTML = content;
  chatMessages.appendChild(div);
}
socket.on("roomUsers", ({ users }) => {
  const usersList = document.getElementById("users");
  usersList.innerHTML = "";
  users.forEach((user) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <img src="https://nangaliahospital.com/wp-content/uploads/2023/05/7.webp" class="avatar" />
      ${user.username}
      <span class="online-dot"></span>
    `;
    usersList.appendChild(li);
  });
});
