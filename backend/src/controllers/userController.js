const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const { uploadSingle } = require('../middleware/uploadMiddleware');
const fs = require('fs');
const path = require('path');

// Get user profile
const getProfile = async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT id, email, full_name, role, phone, address, province, city, 
              blood_type, rhesus, weight, height, last_donation, total_donations, 
              profile_photo, is_verified, is_active, created_at 
       FROM users WHERE id = ?`,
      [req.userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  const { full_name, phone, address, province, city, weight, height, blood_type, rhesus } = req.body;
  
  try {
    await pool.execute(
      `UPDATE users SET 
        full_name = ?, phone = ?, address = ?, 
        province = ?, city = ?, weight = ?, height = ?,
        blood_type = ?, rhesus = ?
       WHERE id = ?`,
      [full_name, phone, address, province, city, weight, height, blood_type, rhesus, req.userId]
    );
    
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Upload profile photo
const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const photoUrl = `/uploads/${req.file.filename}`;
    
    // Get old photo to delete
    const [users] = await pool.execute(
      'SELECT profile_photo FROM users WHERE id = ?',
      [req.userId]
    );
    
    if (users[0].profile_photo) {
      const oldPhotoPath = path.join(__dirname, '../../', users[0].profile_photo);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }
    
    await pool.execute(
      'UPDATE users SET profile_photo = ? WHERE id = ?',
      [photoUrl, req.userId]
    );
    
    res.json({ photoUrl, message: 'Photo uploaded successfully' });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  const userId = req.userId;
  const userRole = req.userRole;
  
  try {
    const stats = {};
    
    // Get donation stats for donors
    if (userRole === 'pendonor') {
      const [donationStats] = await pool.execute(
        `SELECT 
          COUNT(*) as total_donations,
          SUM(quantity) as total_blood_donated,
          MAX(donation_date) as last_donation_date
         FROM donation_history 
         WHERE donor_id = ? AND status = 'berhasil'`,
        [userId]
      );
      stats.donations = donationStats[0];
    }
    
    // Get request stats for patients
    if (userRole === 'pasien') {
      const [requestStats] = await pool.execute(
        `SELECT 
          COUNT(*) as total_requests,
          SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) as pending_requests,
          SUM(CASE WHEN status = 'diproses' THEN 1 ELSE 0 END) as processing_requests,
          SUM(CASE WHEN status IN ('dipenuhi', 'selesai') THEN 1 ELSE 0 END) as completed_requests
         FROM donation_requests 
         WHERE patient_id = ?`,
        [userId]
      );
      stats.requests = requestStats[0];
    }
    
    // Get appointment stats
    const [appointmentStats] = await pool.execute(
      `SELECT 
        COUNT(*) as total_appointments,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_appointments,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed_appointments,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_appointments
       FROM appointments 
       WHERE ${userRole === 'pasien' ? 'patient_id' : 'doctor_id'} = ?`,
      [userId]
    );
    stats.appointments = appointmentStats[0];
    
    res.json(stats);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

// Get all users (for admin/PMI)
const getAllUsers = async (req, res) => {
  const { role, is_verified, search, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  
  let query = `SELECT id, email, full_name, role, phone, is_verified, is_active, created_at FROM users WHERE 1=1`;
  const params = [];
  
  if (role) {
    query += ` AND role = ?`;
    params.push(role);
  }
  
  if (is_verified !== undefined) {
    query += ` AND is_verified = ?`;
    params.push(is_verified === 'true');
  }
  
  if (search) {
    query += ` AND (full_name LIKE ? OR email LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  
  query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  try {
    const [users] = await pool.execute(query, params);
    
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM users WHERE 1=1 ${role ? 'AND role = ?' : ''} ${search ? 'AND (full_name LIKE ? OR email LIKE ?)' : ''}`,
      role ? [role] : search ? [`%${search}%`, `%${search}%`] : []
    );
    
    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [users] = await pool.execute(
      `SELECT id, email, full_name, role, phone, address, province, city, 
              blood_type, rhesus, profile_photo, is_verified, created_at 
       FROM users WHERE id = ? AND is_active = true`,
      [id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Get user by id error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};

// Verify user (for PMI)
const verifyUser = async (req, res) => {
  const { userId } = req.params;
  const { is_verified } = req.body;
  
  try {
    await pool.execute(
      'UPDATE users SET is_verified = ? WHERE id = ?',
      [is_verified, userId]
    );
    
    // Create notification for user
    await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, 'Akun Terverifikasi', 
       `Akun Anda telah ${is_verified ? 'diverifikasi' : 'ditolak'}. ${!is_verified ? 'Silakan hubungi admin untuk informasi lebih lanjut.' : ''}`,
       'system', null]
    );
    
    res.json({ message: `User ${is_verified ? 'verified' : 'unverified'} successfully` });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({ error: 'Failed to verify user' });
  }
};

// Deactivate/activate user
const toggleUserStatus = async (req, res) => {
  const { userId } = req.params;
  const { is_active } = req.body;
  
  try {
    await pool.execute(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [is_active, userId]
    );
    
    // Create notification for user
    await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, 'Status Akun Diperbarui', 
       `Akun Anda telah ${is_active ? 'diaktifkan' : 'dinonaktifkan'}. ${!is_active ? 'Silakan hubungi admin untuk informasi lebih lanjut.' : ''}`,
       'system', null]
    );
    
    res.json({ message: `User ${is_active ? 'activated' : 'deactivated'} successfully` });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
};

// Get user settings
const getUserSettings = async (req, res) => {
  const userId = req.userId;
  
  try {
    const [settings] = await pool.execute(
      `SELECT settings FROM users WHERE id = ?`,
      [userId]
    );
    
    const userSettings = settings[0]?.settings || {
      notifications: {
        email_notifications: true,
        push_notifications: true,
        request_alerts: true,
        response_alerts: true,
        appointment_reminders: true,
        stock_alerts: true
      },
      appearance: {
        dark_mode: false,
        compact_view: false,
        animations: true
      },
      language: 'id',
      privacy: {
        show_email: false,
        show_phone: false,
        show_address: false
      }
    };
    
    res.json(userSettings);
  } catch (error) {
    console.error('Get user settings error:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

// Update user settings
const updateUserSettings = async (req, res) => {
  const userId = req.userId;
  const settings = req.body;
  
  try {
    await pool.execute(
      `UPDATE users SET settings = ? WHERE id = ?`,
      [JSON.stringify(settings), userId]
    );
    
    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Update user settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadPhoto,
  getUserStats,
  getAllUsers,
  getUserById,
  verifyUser,
  toggleUserStatus,
  getUserSettings,
  updateUserSettings
};