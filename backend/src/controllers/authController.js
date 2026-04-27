const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { validationResult } = require('express-validator');

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

  return { accessToken, refreshToken };
};

// Register new user
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    email, password, full_name, role, phone, address,
    province, city, blood_type, rhesus, weight, height
  } = req.body;

  let connection;
  try {
    connection = await pool.getConnection();

    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user - is_verified=true agar bisa langsung login tanpa verifikasi email
    const [result] = await connection.execute(
      `INSERT INTO users (
        email, password, full_name, role, phone, address,
        province, city, blood_type, rhesus, weight, height,
        is_verified, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email, hashedPassword, full_name, role || 'pendonor',
        phone || null, address || null, province || null, city || null,
        blood_type || null, rhesus || null,
        weight ? Number(weight) : null,
        height ? Number(height) : null,
        true,
        true   
      ]
    );

    const newUser = {
      id: result.insertId,
      email,
      role: role || 'pendonor',
      full_name
    };

    const { accessToken, refreshToken } = generateTokens(newUser);

    await connection.execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, result.insertId]
    );

    res.status(201).json({
      message: 'Pendaftaran berhasil',
      token: accessToken,
      accessToken,
      refreshToken,
      user: {
        id: result.insertId,
        email,
        full_name,
        role: role || 'pendonor',
        blood_type: blood_type || null,
        city: city || null,
        is_verified: true,
        is_active: true
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Pendaftaran gagal: ' + error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Login user
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const user = users[0];

    if (user.is_active === false || user.is_active === 0) {
      return res.status(401).json({ error: 'Akun dinonaktifkan. Hubungi admin.' });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    await pool.execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, user.id]
    );

    const { password: _, refresh_token: __, reset_token: ___, ...userWithoutPassword } = user;

    res.json({
      message: 'Login berhasil',
      token: accessToken,      
      accessToken,            
      refreshToken,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login gagal: ' + error.message });
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token diperlukan' });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    const [users] = await pool.execute(
      'SELECT * FROM users WHERE id = ? AND refresh_token = ?',
      [decoded.id, refreshToken]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Refresh token tidak valid' });
    }

    const user = users[0];
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    await pool.execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [newRefreshToken, user.id]
    );

    res.json({ token: accessToken, accessToken, refreshToken: newRefreshToken });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Refresh token tidak valid' });
  }
};

// Logout
const logout = async (req, res) => {
  const userId = req.userId;
  try {
    await pool.execute('UPDATE users SET refresh_token = NULL WHERE id = ?', [userId]);
    res.json({ message: 'Logout berhasil' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout gagal' });
  }
};

const verifyEmail = async (req, res) => {
  const { token } = req.params;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    await pool.execute('UPDATE users SET is_verified = true WHERE id = ?', [decoded.id]);
    res.json({ message: 'Email berhasil diverifikasi' });
  } catch (error) {
    res.status(400).json({ error: 'Token tidak valid atau sudah kadaluarsa' });
  }
};

// Resend verification
const resendVerification = async (req, res) => {
  res.json({ message: 'Akun sudah aktif, tidak perlu verifikasi email' });
};

// Forgot password
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const [users] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'Email tidak ditemukan' });
    }
    const resetToken = jwt.sign(
      { id: users[0].id, email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expiry = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?',
      [resetToken, users[0].id]
    );
    res.json({ message: 'Link reset password telah dikirim ke email Anda', resetToken });
  } catch (error) {
    res.status(500).json({ error: 'Gagal memproses permintaan' });
  }
};

const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [users] = await pool.execute(
      'SELECT id FROM users WHERE id = ? AND reset_token = ? AND reset_token_expiry > NOW()',
      [decoded.id, token]
    );
    if (users.length === 0) {
      return res.status(400).json({ error: 'Token tidak valid atau sudah kadaluarsa' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [hashedPassword, decoded.id]
    );
    res.json({ message: 'Password berhasil direset' });
  } catch (error) {
    res.status(400).json({ error: 'Token tidak valid atau sudah kadaluarsa' });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.userId;
  try {
    const [users] = await pool.execute('SELECT password FROM users WHERE id = ?', [userId]);
    const isValid = await bcrypt.compare(currentPassword, users[0].password);
    if (!isValid) {
      return res.status(401).json({ error: 'Password saat ini salah' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
    res.json({ message: 'Password berhasil diubah' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengubah password' });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT id, email, full_name, role, phone, address, province, city,
              blood_type, rhesus, weight, height, last_donation, total_donations,
              profile_photo, is_verified, is_active, created_at
       FROM users WHERE id = ?`,
      [req.userId]
    );
    if (users.length === 0) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil data user' });
  }
};

module.exports = {
  register, login, refreshToken, logout,
  verifyEmail, resendVerification,
  forgotPassword, resetPassword,
  changePassword, getCurrentUser
};