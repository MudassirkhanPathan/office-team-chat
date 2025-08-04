const Message = require("../models/messageModel");

const getChatHistory = async (room) => {
  return await Message.find({ room }).sort({ date: 1 });
};

const saveMessage = async (data) => {
  const message = new Message(data);
  await message.save();
  return message;
};

module.exports = { getChatHistory, saveMessage };
