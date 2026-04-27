const pool = require('../config/database');
const { formatDate } = require('../utils/helpers');

// Get messages between two users
const getMessages = async (req, res) => {
  const { userId } = req.params;
  const currentUserId = req.userId;
  const { page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * limit;
  
  try {
    const [users] = await pool.execute(
      'SELECT id, full_name, profile_photo, role, is_active FROM users WHERE id = ? AND is_active = true',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const [messages] = await pool.execute(
      `SELECT cm.*, 
              u.full_name as sender_name,
              u.profile_photo as sender_photo
       FROM chat_messages cm
       LEFT JOIN users u ON cm.sender_id = u.id
       WHERE (cm.sender_id = ? AND cm.receiver_id = ?) 
          OR (cm.sender_id = ? AND cm.receiver_id = ?)
       ORDER BY cm.created_at DESC
       LIMIT ? OFFSET ?`,
      [currentUserId, userId, userId, currentUserId, parseInt(limit), offset]
    );
    
    await pool.execute(
      `UPDATE chat_messages 
       SET is_read = true, read_at = NOW()
       WHERE sender_id = ? AND receiver_id = ? AND is_read = false`,
      [userId, currentUserId]
    );
    
    const formattedMessages = messages.reverse().map(msg => ({
      ...msg,
      formatted_date: formatDate(msg.created_at, 'datetime'),
      is_own_message: msg.sender_id === currentUserId
    }));
    
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM chat_messages 
       WHERE (sender_id = ? AND receiver_id = ?) 
          OR (sender_id = ? AND receiver_id = ?)`,
      [currentUserId, userId, userId, currentUserId]
    );
    
    res.json({
      messages: formattedMessages,
      other_user: users[0],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

const sendMessage = async (req, res) => {
  const { userId } = req.params;
  const { message } = req.body;
  const senderId = req.userId;
  const senderName = req.user.full_name;
  
  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }
  
  if (message.length > 5000) {
    return res.status(400).json({ error: 'Message too long (max 5000 characters)' });
  }
  
  try {
    const [users] = await pool.execute(
      'SELECT id, full_name FROM users WHERE id = ? AND is_active = true',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'Recipient not found' });
    }
    
    const [result] = await pool.execute(
      `INSERT INTO chat_messages (sender_id, receiver_id, message)
       VALUES (?, ?, ?)`,
      [senderId, userId, message.trim()]
    );
    
    const newMessage = {
      id: result.insertId,
      sender_id: senderId,
      receiver_id: userId,
      message: message.trim(),
      is_read: false,
      created_at: new Date(),
      formatted_date: formatDate(new Date(), 'datetime'),
      is_own_message: true,
      sender_name: senderName
    };
    
    await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, 'Pesan Baru', `Anda menerima pesan baru dari ${senderName}`, 'system', result.insertId]
    );
    
    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

const markAsRead = async (req, res) => {
  const { messageId } = req.params;
  const userId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'UPDATE chat_messages SET is_read = true, read_at = NOW() WHERE id = ? AND receiver_id = ?',
      [messageId, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
};

const getConversations = async (req, res) => {
  const currentUserId = req.userId;
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  
  try {
    const [conversations] = await pool.execute(
      `SELECT 
         u.id,
         u.full_name,
         u.profile_photo,
         u.role,
         u.is_verified,
         (SELECT message FROM chat_messages 
          WHERE (sender_id = u.id AND receiver_id = ?) 
             OR (sender_id = ? AND receiver_id = u.id)
          ORDER BY created_at DESC LIMIT 1) as last_message,
         (SELECT created_at FROM chat_messages 
          WHERE (sender_id = u.id AND receiver_id = ?) 
             OR (sender_id = ? AND receiver_id = u.id)
          ORDER BY created_at DESC LIMIT 1) as last_message_time,
         (SELECT COUNT(*) FROM chat_messages 
          WHERE sender_id = u.id AND receiver_id = ? AND is_read = false) as unread_count
       FROM users u
       WHERE u.id IN (
         SELECT DISTINCT 
           CASE 
             WHEN sender_id = ? THEN receiver_id 
             ELSE sender_id 
           END
         FROM chat_messages 
         WHERE sender_id = ? OR receiver_id = ?
       )
       AND u.id != ?
       AND u.is_active = true
       ORDER BY last_message_time DESC
       LIMIT ? OFFSET ?`,
      [currentUserId, currentUserId, currentUserId, currentUserId, 
       currentUserId, currentUserId, currentUserId, currentUserId, 
       currentUserId, parseInt(limit), offset]
    );
    
    const formattedConversations = conversations.map(conv => ({
      ...conv,
      last_message_time_formatted: conv.last_message_time ? formatDate(conv.last_message_time, 'datetime') : null,
      last_message_preview: conv.last_message ? 
        (conv.last_message.length > 50 ? conv.last_message.substring(0, 50) + '...' : conv.last_message) 
        : 'Belum ada pesan'
    }));
    
    const [countResult] = await pool.execute(
      `SELECT COUNT(DISTINCT 
         CASE 
           WHEN sender_id = ? THEN receiver_id 
           ELSE sender_id 
         END) as total
       FROM chat_messages 
       WHERE sender_id = ? OR receiver_id = ?`,
      [currentUserId, currentUserId, currentUserId]
    );
    
    res.json({
      conversations: formattedConversations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
};

const getUnreadCount = async (req, res) => {
  const currentUserId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'SELECT COUNT(*) as count FROM chat_messages WHERE receiver_id = ? AND is_read = false',
      [currentUserId]
    );
    
    res.json({ unread_count: result[0].count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
};

const deleteMessage = async (req, res) => {
  const { messageId } = req.params;
  const userId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'DELETE FROM chat_messages WHERE id = ? AND sender_id = ?',
      [messageId, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    res.json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  markAsRead,
  getConversations,
  getUnreadCount,
  deleteMessage
};