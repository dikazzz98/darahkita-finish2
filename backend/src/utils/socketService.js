const pool = require('../config/database');

const socketService = (io) => {
  // Store connected users
  const connectedUsers = new Map();
  
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // User authentication
    socket.on('authenticate', async (userId) => {
      connectedUsers.set(userId, socket.id);
      socket.userId = userId;
      socket.join(`user_${userId}`);
      console.log(`User ${userId} authenticated with socket ${socket.id}`);
      
      // Broadcast user online status
      io.emit('user-online', { userId });
    });
    
    // Send message
    socket.on('send-message', async (data) => {
      const { receiverId, message, senderId } = data;
      
      try {
        // Save message to database
        const [result] = await pool.execute(
          `INSERT INTO chat_messages (sender_id, receiver_id, message)
           VALUES (?, ?, ?)`,
          [senderId, receiverId, message]
        );
        
        // Get sender info
        const [sender] = await pool.execute(
          'SELECT full_name, profile_photo FROM users WHERE id = ?',
          [senderId]
        );
        
        const newMessage = {
          id: result.insertId,
          sender_id: senderId,
          receiver_id: receiverId,
          message,
          is_read: false,
          created_at: new Date(),
          sender_name: sender[0]?.full_name,
          sender_photo: sender[0]?.profile_photo
        };
        
        // Send to receiver if online
        io.to(`user_${receiverId}`).emit('new-message', newMessage);
        
        // Also send back to sender for confirmation
        socket.emit('message-sent', newMessage);
        
        // Create notification for receiver
        await pool.execute(
          `INSERT INTO notifications (user_id, title, message, type, related_id)
           VALUES (?, ?, ?, ?, ?)`,
          [receiverId, 'Pesan Baru', `Anda menerima pesan baru dari ${sender[0]?.full_name}`, 'system', result.insertId]
        );
        
      } catch (error) {
        console.error('Error saving message:', error);
        socket.emit('message-error', { error: 'Failed to send message' });
      }
    });
    
    // Typing indicator
    socket.on('typing', (data) => {
      const { receiverId, isTyping } = data;
      socket.to(`user_${receiverId}`).emit('user-typing', {
        userId: socket.userId,
        isTyping
      });
    });
    
    // Mark messages as read
    socket.on('mark-read', async (data) => {
      const { senderId } = data;
      
      try {
        await pool.execute(
          `UPDATE chat_messages 
           SET is_read = true, read_at = NOW()
           WHERE sender_id = ? AND receiver_id = ? AND is_read = false`,
          [senderId, socket.userId]
        );
        
        // Notify sender that messages were read
        io.to(`user_${senderId}`).emit('messages-read', {
          readerId: socket.userId
        });
        
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });
    
    // Join request room for notifications
    socket.on('join-request-room', (requestId) => {
      socket.join(`request_${requestId}`);
    });
    
    // Leave request room
    socket.on('leave-request-room', (requestId) => {
      socket.leave(`request_${requestId}`);
    });
    
    // Join appointment room
    socket.on('join-appointment-room', (appointmentId) => {
      socket.join(`appointment_${appointmentId}`);
    });
    
    // Leave appointment room
    socket.on('leave-appointment-room', (appointmentId) => {
      socket.leave(`appointment_${appointmentId}`);
    });
    
    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
        console.log(`User ${socket.userId} disconnected`);
        
        // Broadcast user offline status
        io.emit('user-offline', { userId: socket.userId });
      }
    });
  });
  
  // Helper function to emit notification to user
  const emitNotification = (userId, notification) => {
    io.to(`user_${userId}`).emit('new-notification', notification);
  };
  
  // Helper function to emit request update
  const emitRequestUpdate = (requestId, data) => {
    io.to(`request_${requestId}`).emit('request-update', data);
  };
  
  // Helper function to emit appointment update
  const emitAppointmentUpdate = (appointmentId, data) => {
    io.to(`appointment_${appointmentId}`).emit('appointment-update', data);
  };
  
  // Helper function to check if user is online
  const isUserOnline = (userId) => {
    return connectedUsers.has(userId);
  };
  
  return {
    emitNotification,
    emitRequestUpdate,
    emitAppointmentUpdate,
    isUserOnline
  };
};

module.exports = socketService;