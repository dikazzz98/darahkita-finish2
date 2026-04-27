const pool = require('../config/database');
const { createNotification } = require('./notificationController');

const createAppointment = async (req, res) => {
  const { doctor_id, hospital_id, appointment_date, purpose, notes } = req.body;
  const patient_id = req.userId;
  
  // Validate inputs
  if (!doctor_id || !hospital_id || !appointment_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const [doctors] = await pool.execute(
      'SELECT id, full_name, email FROM users WHERE id = ? AND role = "dokter" AND is_active = true',
      [doctor_id]
    );
    
    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    const [hospitals] = await pool.execute(
      'SELECT id, name FROM hospitals WHERE id = ?',
      [hospital_id]
    );
    
    if (hospitals.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }
    
    const [conflicts] = await pool.execute(
      `SELECT id FROM appointments 
       WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'`,
      [doctor_id, appointment_date]
    );
    
    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'Time slot already booked' });
    }
    
    const [result] = await pool.execute(
      `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, purpose, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [patient_id, doctor_id, hospital_id, appointment_date, purpose, notes]
    );
    
    const [patients] = await pool.execute(
      'SELECT full_name FROM users WHERE id = ?',
      [patient_id]
    );
    
    await createNotification(
      doctor_id,
      'Janji Temu Baru',
      `Pasien ${patients[0].full_name} telah membuat janji temu dengan Anda pada ${new Date(appointment_date).toLocaleString('id-ID')}`,
      'appointment',
      result.insertId
    );
    
    res.status(201).json({
      message: 'Appointment created successfully',
      appointment_id: result.insertId
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
};

const getAppointments = async (req, res) => {
  const { status, page = 1, limit = 10, date_from, date_to } = req.query;
  const offset = (page - 1) * limit;
  const userId = req.userId;
  const userRole = req.userRole;
  
  let query = `
    SELECT a.*, 
           p.full_name as patient_name, p.phone as patient_phone, p.email as patient_email,
           d.full_name as doctor_name, d.phone as doctor_phone, d.specialization,
           h.name as hospital_name, h.address as hospital_address, h.phone as hospital_phone
    FROM appointments a
    LEFT JOIN users p ON a.patient_id = p.id
    LEFT JOIN users d ON a.doctor_id = d.id
    LEFT JOIN hospitals h ON a.hospital_id = h.id
    WHERE 1=1
  `;
  const params = [];
  
  if (userRole === 'pasien') {
    query += ` AND a.patient_id = ?`;
    params.push(userId);
  } else if (userRole === 'dokter') {
    query += ` AND a.doctor_id = ?`;
    params.push(userId);
  }
  
  if (status) {
    query += ` AND a.status = ?`;
    params.push(status);
  }
  
  if (date_from) {
    query += ` AND a.appointment_date >= ?`;
    params.push(date_from);
  }
  
  if (date_to) {
    query += ` AND a.appointment_date <= ?`;
    params.push(date_to);
  }
  
  query += ` ORDER BY a.appointment_date ASC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  try {
    const [appointments] = await pool.execute(query, params);
    
    let countQuery = `SELECT COUNT(*) as total FROM appointments WHERE 1=1`;
    const countParams = [];
    
    if (userRole === 'pasien') {
      countQuery += ` AND patient_id = ?`;
      countParams.push(userId);
    } else if (userRole === 'dokter') {
      countQuery += ` AND doctor_id = ?`;
      countParams.push(userId);
    }
    
    if (status) {
      countQuery += ` AND status = ?`;
      countParams.push(status);
    }
    
    const [countResult] = await pool.execute(countQuery, countParams);
    
    res.json({
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ error: 'Failed to get appointments' });
  }
};

const getAppointmentById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [appointments] = await pool.execute(
      `SELECT a.*, 
              p.full_name as patient_name, p.phone as patient_phone, p.email as patient_email,
              d.full_name as doctor_name, d.phone as doctor_phone, d.specialization,
              h.name as hospital_name, h.address as hospital_address, h.phone as hospital_phone
       FROM appointments a
       LEFT JOIN users p ON a.patient_id = p.id
       LEFT JOIN users d ON a.doctor_id = d.id
       LEFT JOIN hospitals h ON a.hospital_id = h.id
       WHERE a.id = ?`,
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    if (req.userRole === 'pasien' && appointment.patient_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (req.userRole === 'dokter' && appointment.doctor_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(appointment);
  } catch (error) {
    console.error('Get appointment by id error:', error);
    res.status(500).json({ error: 'Failed to get appointment' });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status, cancellation_reason } = req.body;
  const userId = req.userId;
  const userRole = req.userRole;
  
  const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'rescheduled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  
  try {
    const [appointments] = await pool.execute(
      'SELECT patient_id, doctor_id, appointment_date FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    // Check permission
    if (userRole === 'pasien' && appointment.patient_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (userRole === 'dokter' && appointment.doctor_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (status === 'cancelled') {
      const appointmentTime = new Date(appointment.appointment_date);
      const now = new Date();
      const hoursDiff = (appointmentTime - now) / (1000 * 60 * 60);
      
      if (hoursDiff < 2) {
        return res.status(400).json({ error: 'Cannot cancel appointment less than 2 hours before schedule' });
      }
    }
    
    await pool.execute(
      'UPDATE appointments SET status = ? WHERE id = ?',
      [status, id]
    );
    
    const notificationUserId = userRole === 'pasien' ? appointment.doctor_id : appointment.patient_id;
    const statusMessage = {
      confirmed: 'telah dikonfirmasi',
      cancelled: 'telah dibatalkan',
      completed: 'telah selesai',
      rescheduled: 'telah dijadwalkan ulang'
    };
    
    await createNotification(
      notificationUserId,
      'Status Janji Temu Diperbarui',
      `Janji temu Anda ${statusMessage[status] || 'diperbarui'}${cancellation_reason ? ` dengan alasan: ${cancellation_reason}` : ''}`,
      'appointment',
      id
    );
    
    res.json({ message: 'Appointment status updated successfully' });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ error: 'Failed to update appointment status' });
  }
};

const cancelAppointment = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const userId = req.userId;
  
  try {
    const [appointments] = await pool.execute(
      'SELECT patient_id, doctor_id, appointment_date FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    if (appointment.patient_id !== userId) {
      return res.status(403).json({ error: 'Only patient can cancel appointment' });
    }
    
    if (new Date(appointment.appointment_date) < new Date()) {
      return res.status(400).json({ error: 'Cannot cancel past appointments' });
    }
    
    const [result] = await pool.execute(
      'UPDATE appointments SET status = "cancelled" WHERE id = ? AND patient_id = ?',
      [id, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appointment not found or already cancelled' });
    }
    
    // Notify doctor
    await createNotification(
      appointment.doctor_id,
      'Janji Temu Dibatalkan',
      `Pasien telah membatalkan janji temu${reason ? ` dengan alasan: ${reason}` : ''}`,
      'appointment',
      id
    );
    
    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
};

const getAvailableSlots = async (req, res) => {
  const { doctor_id, date } = req.query;
  
  if (!doctor_id || !date) {
    return res.status(400).json({ error: 'Doctor ID and date are required' });
  }
  
  try {
    const [doctors] = await pool.execute(
      'SELECT id FROM users WHERE id = ? AND role = "dokter" AND is_active = true',
      [doctor_id]
    );
    
    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    const dayOfWeek = new Date(date).getDay();
    const [schedule] = await pool.execute(
      `SELECT start_time, end_time FROM doctor_schedules 
       WHERE doctor_id = ? AND day_of_week = ? AND is_available = true`,
      [doctor_id, dayOfWeek]
    );
    
    if (schedule.length === 0) {
      return res.json({ slots: [] });
    }
    
    const [booked] = await pool.execute(
      `SELECT appointment_date FROM appointments 
       WHERE doctor_id = ? AND DATE(appointment_date) = ? AND status != 'cancelled'`,
      [doctor_id, date]
    );
    
    const startHour = parseInt(schedule[0].start_time.split(':')[0]);
    const endHour = parseInt(schedule[0].end_time.split(':')[0]);
    const slots = [];
    
    for (let hour = startHour; hour < endHour; hour++) {
      const slotTime = `${date} ${hour.toString().padStart(2, '0')}:00:00`;
      const isBooked = booked.some(b => {
        const bookedHour = new Date(b.appointment_date).getHours();
        return bookedHour === hour;
      });
      
      if (!isBooked) {
        slots.push({
          time: slotTime,
          display: `${hour}:00 - ${hour + 1}:00`
        });
      }
    }
    
    res.json({ slots });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ error: 'Failed to get available slots' });
  }
};

// Reschedule appointment
const rescheduleAppointment = async (req, res) => {
  const { id } = req.params;
  const { new_date, reason } = req.body;
  const userId = req.userId;
  
  try {
    const [appointments] = await pool.execute(
      'SELECT patient_id, doctor_id, hospital_id FROM appointments WHERE id = ?',
      [id]
    );
    
    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    const appointment = appointments[0];
    
    if (appointment.patient_id !== userId && req.userRole !== 'dokter') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const [conflicts] = await pool.execute(
      `SELECT id FROM appointments 
       WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'`,
      [appointment.doctor_id, new_date]
    );
    
    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'New time slot is not available' });
    }
    
    // Create rescheduled appointment
    const [result] = await pool.execute(
      `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, purpose, notes, status, rescheduled_from)
       SELECT patient_id, doctor_id, hospital_id, ?, purpose, CONCAT(notes, ' (Rescheduled from ', appointment_date, ')'), 'pending', ?
       FROM appointments WHERE id = ?`,
      [new_date, id, id]
    );
    
    await pool.execute(
      'UPDATE appointments SET status = "cancelled", cancellation_reason = ? WHERE id = ?',
      [`Rescheduled to ${new_date}${reason ? ` - ${reason}` : ''}`, id]
    );
    
    const notificationMessage = `Appointment has been rescheduled to ${new Date(new_date).toLocaleString()}`;
    await createNotification(appointment.patient_id, 'Appointment Rescheduled', notificationMessage, 'appointment', result.insertId);
    await createNotification(appointment.doctor_id, 'Appointment Rescheduled', notificationMessage, 'appointment', result.insertId);
    
    res.json({ message: 'Appointment rescheduled successfully', new_appointment_id: result.insertId });
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    res.status(500).json({ error: 'Failed to reschedule appointment' });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
  getAvailableSlots,
  rescheduleAppointment
};