import * as chatService from '../services/chat.service.js';
import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';

export const startChat = async (req, res, next) => {
  try {
    const { receiverId, propertyId } = req.body;
    
    const chat = await chatService.createOrAccessChat(req.user._id, receiverId, propertyId);
    
    res.status(200).json({ success: true, data: chat });
  } catch (error) {
    console.error("Chat Access Error:", error.message);
    
    // If Admin is missing, return a specific message
    if (error.message.includes("ADMIN_NOT_FOUND")) {
      return res.status(404).json({ success: false, message: "Official Support is currently offline. (Admin user missing in DB)" });
    }

    res.status(400).json({ success: false, message: error.message });
  }
};

export const fetchMyChats = async (req, res, next) => {
  try {
    const chats = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'firstName lastName avatar role')
      .populate('property', 'title images')
      .sort('-lastMessageAt');

    const sanitizedChats = chats.map(c => {
      const obj = c.toObject();
      if (c.unreadCount instanceof Map) {
        obj.unreadCount = Object.fromEntries(c.unreadCount);
      }
      return obj;
    });

    res.status(200).json({ success: true, data: sanitizedChats });
  } catch (error) { next(error); }
};

// Returns the conversation only if the user is one of its participants.
const findOwnConversation = async (conversationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(conversationId)) return null;
  return Conversation.findOne({ _id: conversationId, participants: userId });
};

export const fetchMessages = async (req, res, next) => {
  try {
    const chat = await findOwnConversation(req.params.chatId, req.user._id);
    if (!chat) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }
    const messages = await Message.find({ conversation: req.params.chatId })
      .populate('sender', 'firstName lastName avatar role')
      .sort('createdAt');
    res.status(200).json({ success: true, data: messages });
  } catch (error) { next(error); }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, receiverId, text, propertyId } = req.body;
    const senderId = req.user._id;

    if (!text || (!receiverId && !conversationId)) {
      return res.status(400).json({ success: false, message: "Text and Receiver (or Conversation ID) are required" });
    }

    // 1. Get or Create the room
    let chat;
    if (conversationId) {
      chat = await findOwnConversation(conversationId, senderId);
      if (!chat) {
        return res.status(404).json({ success: false, message: "Conversation not found" });
      }
    } else {
      chat = await chatService.createOrAccessChat(senderId, receiverId, propertyId);
    }

    // 2. Save message. Delivery/read status is set by the server, never by the sender.
    const message = await chatService.saveNewMessage(senderId, chat._id, text, 'SENT');
    
    // 3. Return the message with the sender details populated
    const populatedMessage = await message.populate('sender', 'firstName lastName avatar role');

    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    console.error("SendMessage Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { chatId } = req.params;
    const chat = await findOwnConversation(chatId, req.user._id);
    if (!chat) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }
    await chatService.markMessagesAsRead(chatId, req.user._id);
    res.status(200).json({ success: true, message: "Marked as read" });
  } catch (error) { next(error); }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await chatService.getTotalUnreadCount(req.user._id);
    res.status(200).json({ success: true, count });
  } catch (error) { next(error); }
};

export const getAllUsersForAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }
    // Find all non-admin users (Owners, Tenants, Managers)
    const users = await User.find({ 
      _id: { $ne: req.user._id },
      role: { $ne: 'ADMIN' }
    }).select('firstName lastName role avatar email phone kycStatus').sort('-createdAt');

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { next(error); }
};

export const getAdminDirectory = async (req, res, next) => {
  try {
    if ((req.user.role || '').toUpperCase() !== 'ADMIN') return res.status(403).json({ message: "Forbidden" });

    // Fetch all non-admin users across the platform
    const users = await User.find({ 
      _id: { $ne: req.user._id },
      role: { $nin: ['ADMIN', 'admin'] } 
    }).select('firstName lastName role avatar email phone kycStatus').sort('-createdAt');

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { next(error); }
};
