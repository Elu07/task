const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');

// GET all conversations
router.get('/conversations', async (req, res) => {
  try {
    const conversations = await Conversation.find().sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET conversation between two users
router.get('/conversations/:key', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ key: req.params.key });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new message
router.post('/conversations/message', async (req, res) => {
  try {
    const { senderId, receiverId, content } = req.body;

    if (!senderId || !receiverId || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create conversation key (same logic as frontend)
    const key = [senderId, receiverId].slice().sort().join('__');

    const newMessage = {
      id: `msg-${Date.now()}`,
      senderId,
      content,
      timestamp: new Date(),
      read: false,
    };

    let conversation = await Conversation.findOne({ key });

    if (!conversation) {
      conversation = new Conversation({
        key,
        participants: [senderId, receiverId],
        messages: [newMessage],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else {
      conversation.messages.push(newMessage);
      conversation.updatedAt = new Date();
    }

    await conversation.save();
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT mark messages as read
router.put('/conversations/:key/read', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ key: req.params.key });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const { userId } = req.body;
    let updated = false;

    conversation.messages.forEach((msg) => {
      if (msg.receiverId === userId && !msg.read) {
        msg.read = true;
        updated = true;
      }
    });

    if (updated) {
      conversation.updatedAt = new Date();
      await conversation.save();
    }

    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE a conversation
router.delete('/conversations/:key', async (req, res) => {
  try {
    const result = await Conversation.deleteOne({ key: req.params.key });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
