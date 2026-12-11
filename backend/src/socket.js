import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Message from './models/message.model.js';
import Conversation from './models/conversation.model.js';
import User from './models/user.model.js';
import { markMessagesAsRead, markMessagesAsDelivered } from './services/chat.service.js';

/**
 * Socket.IO handshake authentication.
 * Clients must send the same JWT used for the REST API in `auth.token`
 * (or as a Bearer Authorization header). The authenticated user id is stored
 * on socket.data.userId and is the only identity the handlers trust.
 */
export const authenticateSocket = async (socket, next) => {
  try {
    const headerToken = socket.handshake?.headers?.authorization?.startsWith('Bearer ')
      ? socket.handshake.headers.authorization.split(' ')[1]
      : null;
    const token = socket.handshake?.auth?.token || headerToken;
    if (!token) return next(new Error('UNAUTHORIZED'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('_id');
    if (!user) return next(new Error('UNAUTHORIZED'));

    socket.data.userId = user._id.toString();
    return next();
  } catch {
    return next(new Error('UNAUTHORIZED'));
  }
};

// Returns the conversation if `userId` is a participant, else null.
export const findParticipantConversation = async (conversationId, userId) => {
  if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId.toString())) return null;
  return Conversation.findOne({ _id: conversationId, participants: userId });
};

export const initSocket = (io) => {
  // Map of userId string -> Set of socket IDs
  const onlineUsers = new Map();

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const currentUserId = socket.data.userId;

    // Every authenticated socket joins its own private room.
    socket.join(currentUserId);
    if (!onlineUsers.has(currentUserId)) onlineUsers.set(currentUserId, new Set());
    onlineUsers.get(currentUserId).add(socket.id);

    const deliverPending = async () => {
      try {
        await markMessagesAsDelivered(currentUserId);
        socket.broadcast.emit('user_online', { userId: currentUserId });
        socket.broadcast.emit('messages_delivered', { recipientId: currentUserId });
      } catch (err) {
        console.error('Socket setup delivery error:', err.message);
      }
    };
    deliverPending();

    // Kept for client compatibility. The id the client sends is ignored:
    // identity comes only from the verified token.
    socket.on('setup', () => {
      socket.join(currentUserId);
    });

    // Chat Room Join: only conversations the user is part of.
    socket.on('join_room', async (roomId) => {
      try {
        if (await findParticipantConversation(roomId, currentUserId)) {
          socket.join(roomId.toString());
        }
      } catch (err) {
        console.error('join_room error:', err.message);
      }
    });

    // Real-time Notification unread count sync (own room only)
    socket.on('notification_read', () => {
      io.to(currentUserId).emit('unread_notification_count_changed');
    });

    // Messaging: relays a message that was already saved through POST /chat/send.
    // The message is re-read from the database so a client cannot forge the
    // sender, text or recipient.
    socket.on('send_message', async (payload) => {
      try {
        const messageId = payload?._id;
        if (!messageId || !mongoose.Types.ObjectId.isValid(messageId.toString())) return;

        const message = await Message.findById(messageId)
          .populate('sender', 'firstName lastName avatar role');
        if (!message) return;

        const senderId = (message.sender?._id || message.sender).toString();
        if (senderId !== currentUserId) return;

        const conversation = await Conversation.findById(message.conversation);
        if (!conversation) return;

        const recipients = conversation.participants
          .map(p => p.toString())
          .filter(p => p !== currentUserId);

        for (const receiverId of recipients) {
          const isReceiverOnline = onlineUsers.has(receiverId) && onlineUsers.get(receiverId).size > 0;
          let finalStatus = message.status || 'SENT';

          if (isReceiverOnline && finalStatus === 'SENT') {
            finalStatus = 'DELIVERED';
            await Message.findByIdAndUpdate(message._id, {
              status: 'DELIVERED',
              deliveredAt: new Date()
            }).catch(() => {});

            io.to(currentUserId).emit('message_delivered', {
              messageId: message._id,
              conversationId: message.conversation
            });
          }

          io.to(receiverId).emit('message_received', {
            ...JSON.parse(JSON.stringify(message)),
            receiverId,
            status: finalStatus
          });
        }
      } catch (err) {
        console.error('send_message error:', err.message);
      }
    });

    // Recipient acknowledges delivery of a message addressed to them.
    socket.on('acknowledge_delivery', async ({ messageId } = {}) => {
      try {
        if (!messageId || !mongoose.Types.ObjectId.isValid(messageId.toString())) return;
        const message = await Message.findById(messageId);
        if (!message) return;

        const senderId = message.sender.toString();
        if (senderId === currentUserId) return;
        if (!(await findParticipantConversation(message.conversation, currentUserId))) return;

        if (message.status === 'SENT') {
          await Message.findByIdAndUpdate(messageId, {
            status: 'DELIVERED',
            deliveredAt: new Date()
          }).catch(() => {});
        }

        io.to(senderId).emit('message_delivered', {
          messageId,
          conversationId: message.conversation
        });
      } catch (err) {
        console.error('acknowledge_delivery error:', err.message);
      }
    });

    // Read Receipt (Double Blue Tick)
    socket.on('mark_as_read', async ({ conversationId } = {}) => {
      try {
        const conversation = await findParticipantConversation(conversationId, currentUserId);
        if (!conversation) return;

        await markMessagesAsRead(conversation._id, currentUserId);

        const others = conversation.participants
          .map(p => p.toString())
          .filter(p => p !== currentUserId);
        for (const other of others) {
          io.to(other).emit('messages_read', {
            conversationId: conversation._id,
            readerId: currentUserId
          });
        }
      } catch (err) {
        console.error('mark_as_read error:', err.message);
      }
    });

    socket.on('disconnect', () => {
      if (onlineUsers.has(currentUserId)) {
        const userSockets = onlineUsers.get(currentUserId);
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(currentUserId);
          socket.broadcast.emit('user_offline', { userId: currentUserId });
        }
      }
    });
  });
};
