const pool = require('../config/database');

// Get dashboard statistics based on user role
const getDashboardStats = async (req, res) => {
  const userId = req.userId;
  const userRole = req.userRole;
  
  try {
    let stats = {};
    
    switch(userRole) {
      case 'pasien':
        // Patient statistics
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
        stats = { ...stats, ...requestStats[0] };
        
        // Appointments
        const [appointmentStats] = await pool.execute(
          `SELECT 
             COUNT(*) as total_appointments,
             SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_appointments,
             SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed_appointments,
             SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_appointments
           FROM appointments 
           WHERE patient_id = ?`,
          [userId]
        );
        stats.appointments = appointmentStats[0];
        
        // Unread notifications
        const [unreadNotif] = await pool.execute(
          'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
          [userId]
        );
        stats.unread_notifications = unreadNotif[0].count;
        break;
        
      case 'pendonor':
        // Donor statistics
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
        
        // Available requests nearby
        const [nearbyRequests] = await pool.execute(
          `SELECT COUNT(*) as count 
           FROM donation_requests 
           WHERE blood_type = ? AND rhesus = ? AND status = 'menunggu'`,
          [req.user.blood_type, req.user.rhesus]
        );
        stats.nearby_requests = nearbyRequests[0].count;
        
        // Unread notifications
        const [unreadNotifDonor] = await pool.execute(
          'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
          [userId]
        );
        stats.unread_notifications = unreadNotifDonor[0].count;
        break;
        
      case 'sukarelawan':
        // Volunteer statistics
        const [helpRequests] = await pool.execute(
          `SELECT 
             COUNT(*) as total_requests_need_help,
             SUM(CASE WHEN urgency = 'darurat' THEN 1 ELSE 0 END) as emergency_requests
           FROM donation_requests 
           WHERE status IN ('menunggu', 'diproses')`,
          []
        );
        stats.requests_need_help = helpRequests[0];
        
        const [pendingVerification] = await pool.execute(
          `SELECT COUNT(*) as count 
           FROM users 
           WHERE is_verified = false AND role IN ('pendonor', 'pasien')`,
          []
        );
        stats.pending_verification = pendingVerification[0].count;
        
        // Unread notifications
        const [unreadNotifVol] = await pool.execute(
          'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
          [userId]
        );
        stats.unread_notifications = unreadNotifVol[0].count;
        break;
        
      case 'pmi':
        // PMI statistics
        const [totalDonors] = await pool.execute(
          `SELECT 
             COUNT(*) as total_donors,
             SUM(CASE WHEN is_verified = true THEN 1 ELSE 0 END) as verified_donors
           FROM users 
           WHERE role = 'pendonor'`,
          []
        );
        stats.donors = totalDonors[0];
        
        const [totalHospitals] = await pool.execute(
          'SELECT COUNT(*) as count FROM hospitals WHERE is_active = true',
          []
        );
        stats.total_hospitals = totalHospitals[0].count;
        
        const [bloodStock] = await pool.execute(
          `SELECT 
             SUM(quantity) as total_stock,
             SUM(CASE WHEN quantity < 10 THEN 1 ELSE 0 END) as critical_stock_items,
             SUM(CASE WHEN quantity BETWEEN 10 AND 29 THEN 1 ELSE 0 END) as low_stock_items,
             SUM(CASE WHEN quantity >= 30 THEN 1 ELSE 0 END) as adequate_stock_items
           FROM blood_stock`,
          []
        );
        stats.blood_stock = bloodStock[0];
        
        const [requestsStats] = await pool.execute(
          `SELECT 
             COUNT(*) as total_requests,
             SUM(CASE WHEN urgency = 'darurat' THEN 1 ELSE 0 END) as emergency_requests,
             SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) as pending_requests,
             SUM(CASE WHEN status IN ('dipenuhi', 'selesai') THEN 1 ELSE 0 END) as completed_requests
           FROM donation_requests 
           WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`,
          []
        );
        stats.requests = requestsStats[0];
        
        // Unread notifications
        const [unreadNotifPMI] = await pool.execute(
          'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = false',
          [userId]
        );
        stats.unread_notifications = unreadNotifPMI[0].count;
        break;
        
      default:
        break;
    }
    
    res.json(stats);
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get dashboard statistics' });
  }
};

// Get recent activities
const getRecentActivities = async (req, res) => {
  const userId = req.userId;
  const userRole = req.userRole;
  const { limit = 10 } = req.query;
  
  try {
    let activities = [];
    
    if (userRole === 'pasien') {
      // Get recent donation requests
      const [requests] = await pool.execute(
        `SELECT 
           'request' as type,
           request_code as code,
           status,
           created_at,
           blood_type,
           quantity,
           'Permintaan donor' as title
         FROM donation_requests 
         WHERE patient_id = ?
         ORDER BY created_at DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = [...activities, ...requests];
      
      // Get recent appointments
      const [appointments] = await pool.execute(
        `SELECT 
           'appointment' as type,
           a.status,
           a.appointment_date,
           h.name as hospital_name,
           'Janji temu' as title
         FROM appointments a
         JOIN hospitals h ON a.hospital_id = h.id
         WHERE a.patient_id = ?
         ORDER BY a.created_at DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = [...activities, ...appointments];
      
    } else if (userRole === 'pendonor') {
      // Get recent donation history
      const [donations] = await pool.execute(
        `SELECT 
           'donation' as type,
           donation_date,
           status,
           quantity,
           blood_type,
           'Donor darah' as title
         FROM donation_history 
         WHERE donor_id = ?
         ORDER BY donation_date DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = [...activities, ...donations];
      
      // Get recent responses
      const [responses] = await pool.execute(
        `SELECT 
           'response' as type,
           dr.status,
           dr.responded_at,
           r.blood_type,
           'Respon permintaan' as title
         FROM donor_responses dr
         JOIN donation_requests r ON dr.request_id = r.id
         WHERE dr.donor_id = ?
         ORDER BY dr.responded_at DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = [...activities, ...responses];
      
    } else if (userRole === 'sukarelawan') {
      // Get recent requests that need help
      const [requests] = await pool.execute(
        `SELECT 
           'request_need_help' as type,
           r.request_code,
           r.urgency,
           r.created_at,
           u.full_name as patient_name,
           'Permintaan butuh bantuan' as title
         FROM donation_requests r
         JOIN users u ON r.patient_id = u.id
         WHERE r.status IN ('menunggu', 'diproses')
         ORDER BY 
           CASE r.urgency 
             WHEN 'darurat' THEN 1 
             WHEN 'urgent' THEN 2 
             ELSE 3 
           END,
           r.created_at DESC
         LIMIT ?`,
        [parseInt(limit)]
      );
      activities = [...activities, ...requests];
      
    } else if (userRole === 'pmi') {
      // Get recent blood stock updates
      const [stockUpdates] = await pool.execute(
        `SELECT 
           'stock_update' as type,
           bs.quantity,
           bs.blood_type,
           bs.rhesus,
           bs.last_updated,
           h.name as hospital_name,
           'Update stok darah' as title
         FROM blood_stock bs
         JOIN hospitals h ON bs.hospital_id = h.id
         WHERE bs.last_updated >= DATE_SUB(NOW(), INTERVAL 7 DAY)
         ORDER BY bs.last_updated DESC
         LIMIT ?`,
        [parseInt(limit)]
      );
      activities = [...activities, ...stockUpdates];
      
      // Get recent verifications
      const [verifications] = await pool.execute(
        `SELECT 
           'verification' as type,
           u.full_name as user_name,
           u.role as user_role,
           u.is_verified,
           u.updated_at,
           'Verifikasi pengguna' as title
         FROM users u
         WHERE u.updated_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
           AND u.role IN ('pendonor', 'pasien')
         ORDER BY u.updated_at DESC
         LIMIT ?`,
        [parseInt(limit)]
      );
      activities = [...activities, ...verifications];
    }
    
    // Sort by date and limit
    activities.sort((a, b) => {
      const dateA = a.created_at || a.appointment_date || a.donation_date || a.responded_at || a.last_updated || a.updated_at;
      const dateB = b.created_at || b.appointment_date || b.donation_date || b.responded_at || b.last_updated || b.updated_at;
      return new Date(dateB) - new Date(dateA);
    });
    
    res.json(activities.slice(0, parseInt(limit)));
  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({ error: 'Failed to get recent activities' });
  }
};

// Get chart data for dashboard
const getChartData = async (req, res) => {
  const userRole = req.userRole;
  const userId = req.userId;
  
  try {
    let chartData = {};
    
    if (userRole === 'pmi') {
      // Blood stock by type chart
      const [bloodStockByType] = await pool.execute(
        `SELECT 
           CONCAT(blood_type, rhesus) as name,
           SUM(quantity) as total_quantity
         FROM blood_stock
         GROUP BY blood_type, rhesus
         ORDER BY blood_type, rhesus`
      );
      chartData.blood_stock = bloodStockByType;
      
      // Monthly donation trend
      const [monthlyTrend] = await pool.execute(
        `SELECT 
           DATE_FORMAT(created_at, '%Y-%m') as month,
           COUNT(*) as total_requests,
           SUM(CASE WHEN status IN ('dipenuhi', 'selesai') THEN 1 ELSE 0 END) as completed_requests
         FROM donation_requests
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m')
         ORDER BY month ASC`
      );
      chartData.monthly_trend = monthlyTrend;
      
      // Donor growth
      const [donorGrowth] = await pool.execute(
        `SELECT 
           DATE_FORMAT(created_at, '%Y-%m') as month,
           COUNT(*) as new_donors
         FROM users
         WHERE role = 'pendonor' 
           AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m')
         ORDER BY month ASC`
      );
      chartData.donor_growth = donorGrowth;
      
      // Blood type distribution among donors
      const [bloodTypeDistribution] = await pool.execute(
        `SELECT 
           CONCAT(blood_type, rhesus) as name,
           COUNT(*) as count
         FROM users
         WHERE role = 'pendonor' AND blood_type IS NOT NULL
         GROUP BY blood_type, rhesus`
      );
      chartData.blood_type_distribution = bloodTypeDistribution;
      
    } else if (userRole === 'pendonor') {
      // Donation history over time
      const [donationHistory] = await pool.execute(
        `SELECT 
           DATE_FORMAT(donation_date, '%Y-%m') as month,
           COUNT(*) as donation_count,
           SUM(quantity) as total_quantity
         FROM donation_history
         WHERE donor_id = ? 
           AND donation_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
         GROUP BY DATE_FORMAT(donation_date, '%Y-%m')
         ORDER BY month ASC`,
        [userId]
      );
      chartData.donation_history = donationHistory;
      
    } else if (userRole === 'pasien') {
      // Request status distribution
      const [requestStatus] = await pool.execute(
        `SELECT 
           status,
           COUNT(*) as count
         FROM donation_requests
         WHERE patient_id = ?
         GROUP BY status`,
        [userId]
      );
      chartData.request_status = requestStatus;
      
      // Appointment status distribution
      const [appointmentStatus] = await pool.execute(
        `SELECT 
           status,
           COUNT(*) as count
         FROM appointments
         WHERE patient_id = ?
         GROUP BY status`,
        [userId]
      );
      chartData.appointment_status = appointmentStatus;
    }
    
    res.json(chartData);
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({ error: 'Failed to get chart data' });
  }
};

// Get recent notifications (for dashboard widget)
const getRecentNotifications = async (req, res) => {
  const userId = req.userId;
  const { limit = 5 } = req.query;
  
  try {
    const [notifications] = await pool.execute(
      `SELECT id, title, message, type, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, parseInt(limit)]
    );
    
    res.json(notifications);
  } catch (error) {
    console.error('Get recent notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
};

module.exports = {
  getDashboardStats,
  getRecentActivities,
  getChartData,
  getRecentNotifications
};