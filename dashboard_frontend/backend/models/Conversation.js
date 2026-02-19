const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  id: String,
  senderId: String,
  senderName: String,
  receiverId: String,
  content: String,
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
});

const conversationSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, required: true },
    participants: [String],
    messages: [messageSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
