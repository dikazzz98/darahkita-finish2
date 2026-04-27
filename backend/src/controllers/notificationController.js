const pool = require('../config/database');
const { formatDate } = require('../utils/helpers');

// Get user notifications
const getNotifications = async (req, res) => {
  const { page = 1, limit = 20, type, is_read } = req.query;
  const offset = (page - 1) * limit;
  const userId = req.userId;
  
  let query = `
    SELECT n.*, 
           CASE 
             WHEN n.type = 'request' THEN 'Permintaan Donor'
             WHEN n.type = 'response' THEN 'Respon Donor'
             WHEN n.type = 'appointment' THEN 'Janji Temu'
             WHEN n.type = 'stock_alert' THEN 'Alert Stok Darah'
             WHEN n.type = 'reminder' THEN 'Pengingat'
             ELSE 'Sistem'
           END as type_name
    FROM notifications n
    WHERE n.user_id = ?
  `;
  const params = [userId];
  
  if (type) {
    query += ` AND n.type = ?`;
    params.push(type);
  }
  
  if (is_read !== undefined) {
    query += ` AND n.is_read = ?`;
    params.push(is_read === 'true');
  }
  
  query += ` ORDER BY n.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  try {
    const [notifications] = await pool.execute(query, params);
    
    // Format notifications
    const formattedNotifications = notifications.map(notif => ({
      ...notif,
      formatted_date: formatDate(notif.created_at, 'datetime'),
      time_ago: getTimeAgo(notif.created_at)
    }));
    
    // Get unread count
    const [unreadCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
      [userId]
    );
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as count FROM notifications WHERE user_id = ?';
    const countParams = [userId];
    
    if (type) {
      countQuery += ` AND type = ?`;
      countParams.push(type);
    }
    
    const [totalCount] = await pool.execute(countQuery, countParams);
    
    res.json({
      notifications: formattedNotifications,
      unreadCount: unreadCount[0].count,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount[0].count,
        pages: Math.ceil(totalCount[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'UPDATE notifications SET is_read = true, read_at = NOW() WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  const userId = req.userId;
  
  try {
    await pool.execute(
      'UPDATE notifications SET is_read = true, read_at = NOW() WHERE user_id = ? AND is_read = false',
      [userId]
    );
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};

// Create notification (helper function)
const createNotification = async (userId, title, message, type, relatedId = null) => {
  try {
    const [result] = await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, title, message, type, relatedId]
    );
    return result.insertId;
  } catch (error) {
    console.error('Create notification error:', error);
    return null;
  }
};

// Bulk create notifications
const bulkCreateNotifications = async (userIds, title, message, type, relatedId = null) => {
  if (!userIds || userIds.length === 0) return [];
  
  try {
    const values = userIds.map(userId => [userId, title, message, type, relatedId]);
    const placeholders = values.map(() => '(?, ?, ?, ?, ?)').join(',');
    const flatValues = values.flat();
    
    const [result] = await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES ${placeholders}`,
      flatValues
    );
    
    return result.insertId;
  } catch (error) {
    console.error('Bulk create notifications error:', error);
    return [];
  }
};

// Get notification by ID
const getNotificationById = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  
  try {
    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    if (notifications.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json(notifications[0]);
  } catch (error) {
    console.error('Get notification by id error:', error);
    res.status(500).json({ error: 'Failed to get notification' });
  }
};

// Helper function to get time ago
const getTimeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit yang lalu`;
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu yang lalu`;
  return `${Math.floor(diffDays / 30)} bulan yang lalu`;
};

module.exports = {
  getNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification,
  bulkCreateNotifications
};