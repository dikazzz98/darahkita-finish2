const pool = require('../config/database');

// Get all doctors
const getAllDoctors = async (req, res) => {
  const { specialization, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  
  let query = `
    SELECT id, full_name, email, phone, specialization, 
           profile_photo, is_verified, created_at
    FROM users 
    WHERE role = 'dokter' AND is_active = true
  `;
  const params = [];
  
  if (specialization) {
    query += ` AND specialization LIKE ?`;
    params.push(`%${specialization}%`);
  }
  
  query += ` ORDER BY full_name ASC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  try {
    const [doctors] = await pool.execute(query, params);
    
    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM users WHERE role = 'dokter' AND is_active = true`;
    const countParams = [];
    
    if (specialization) {
      countQuery += ` AND specialization LIKE ?`;
      countParams.push(`%${specialization}%`);
    }
    
    const [countResult] = await pool.execute(countQuery, countParams);
    
    res.json({
      doctors,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get all doctors error:', error);
    res.status(500).json({ error: 'Failed to get doctors' });
  }
};

// Get doctor by ID
const getDoctorById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [doctors] = await pool.execute(
      `SELECT id, full_name, email, phone, specialization, 
              profile_photo, is_verified, created_at
       FROM users 
       WHERE id = ? AND role = 'dokter' AND is_active = true`,
      [id]
    );
    
    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    // Get doctor's hospital affiliations
    const [hospitals] = await pool.execute(
      `SELECT h.id, h.name, h.address, h.city, h.phone
       FROM hospitals h
       JOIN doctor_hospitals dh ON h.id = dh.hospital_id
       WHERE dh.doctor_id = ? AND dh.is_active = true`,
      [id]
    );
    
    res.json({
      ...doctors[0],
      hospitals
    });
  } catch (error) {
    console.error('Get doctor by id error:', error);
    res.status(500).json({ error: 'Failed to get doctor' });
  }
};

// Get doctor's schedule
const getDoctorSchedule = async (req, res) => {
  const { id } = req.params;
  const { week_start } = req.query;
  
  try {
    // Check if doctor exists
    const [doctors] = await pool.execute(
      'SELECT id FROM users WHERE id = ? AND role = "dokter" AND is_active = true',
      [id]
    );
    
    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    // Get schedule for the week
    let query = `
      SELECT * FROM doctor_schedules 
      WHERE doctor_id = ?
    `;
    const params = [id];
    
    if (week_start) {
      query += ` AND week_start = ?`;
      params.push(week_start);
    } else {
      // Default to current week
      query += ` AND week_start >= CURDATE() ORDER BY week_start ASC LIMIT 1`;
    }
    
    query += ` ORDER BY day_of_week, start_time`;
    
    const [schedule] = await pool.execute(query, params);
    
    // Get booked appointments
    const [appointments] = await pool.execute(
      `SELECT appointment_date, status FROM appointments 
       WHERE doctor_id = ? AND appointment_date >= CURDATE() 
       AND status != 'cancelled'
       ORDER BY appointment_date ASC`,
      [id]
    );
    
    res.json({
      schedule,
      appointments: appointments.map(a => ({
        date: a.appointment_date,
        status: a.status
      }))
    });
  } catch (error) {
    console.error('Get doctor schedule error:', error);
    res.status(500).json({ error: 'Failed to get schedule' });
  }
};

// Update doctor's schedule
const updateSchedule = async (req, res) => {
  const { schedules } = req.body;
  const doctor_id = req.userId;
  
  if (!Array.isArray(schedules)) {
    return res.status(400).json({ error: 'Schedules must be an array' });
  }
  
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    
    // Delete existing schedule for the week
    const weekStart = schedules[0]?.week_start;
    if (weekStart) {
      await connection.execute(
        'DELETE FROM doctor_schedules WHERE doctor_id = ? AND week_start = ?',
        [doctor_id, weekStart]
      );
    }
    
    // Insert new schedules
    for (const schedule of schedules) {
      await connection.execute(
        `INSERT INTO doctor_schedules 
         (doctor_id, week_start, day_of_week, start_time, end_time, is_available)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [doctor_id, schedule.week_start, schedule.day_of_week, 
         schedule.start_time, schedule.end_time, schedule.is_available !== false]
      );
    }
    
    await connection.commit();
    res.json({ message: 'Schedule updated successfully' });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Update schedule error:', error);
    res.status(500).json({ error: 'Failed to update schedule' });
  } finally {
    if (connection) connection.release();
  }
};

// Get doctor's patients
const getDoctorPatients = async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  
  try {
    const [patients] = await pool.execute(
      `SELECT DISTINCT 
         u.id, u.full_name, u.email, u.phone, u.profile_photo,
         MAX(a.appointment_date) as last_visit,
         COUNT(a.id) as total_visits,
         u.blood_type, u.rhesus
       FROM users u
       JOIN appointments a ON u.id = a.patient_id
       WHERE a.doctor_id = ? AND a.status = 'completed'
       GROUP BY u.id
       ORDER BY last_visit DESC
       LIMIT ? OFFSET ?`,
      [id, parseInt(limit), offset]
    );
    
    const [countResult] = await pool.execute(
      `SELECT COUNT(DISTINCT u.id) as total
       FROM users u
       JOIN appointments a ON u.id = a.patient_id
       WHERE a.doctor_id = ? AND a.status = 'completed'`,
      [id]
    );
    
    res.json({
      patients,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get doctor patients error:', error);
    res.status(500).json({ error: 'Failed to get patients' });
  }
};

// Get doctor's upcoming appointments
const getUpcomingAppointments = async (req, res) => {
  const doctor_id = req.userId;
  const { limit = 10 } = req.query;
  
  try {
    const [appointments] = await pool.execute(
      `SELECT a.*, 
              p.full_name as patient_name, p.phone as patient_phone,
              h.name as hospital_name
       FROM appointments a
       JOIN users p ON a.patient_id = p.id
       JOIN hospitals h ON a.hospital_id = h.id
       WHERE a.doctor_id = ? 
         AND a.appointment_date >= NOW()
         AND a.status IN ('pending', 'confirmed')
       ORDER BY a.appointment_date ASC
       LIMIT ?`,
      [doctor_id, parseInt(limit)]
    );
    
    res.json(appointments);
  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    res.status(500).json({ error: 'Failed to get appointments' });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  getDoctorSchedule,
  updateSchedule,
  getDoctorPatients,
  getUpcomingAppointments
};