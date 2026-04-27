const pool = require('../config/database');
const { formatDate } = require('../utils/helpers');

// Generate donor report
const generateDonorReport = async (req, res) => {
  const { start_date, end_date, status } = req.query;
  
  let query = `
    SELECT 
      u.id,
      u.full_name,
      u.email,
      u.phone,
      u.blood_type,
      u.rhesus,
      u.is_verified,
      u.created_at as registered_date,
      COUNT(dh.id) as total_donations,
      SUM(dh.quantity) as total_blood_donated,
      MAX(dh.donation_date) as last_donation_date
    FROM users u
    LEFT JOIN donation_history dh ON u.id = dh.donor_id AND dh.status = 'berhasil'
    WHERE u.role = 'pendonor'
  `;
  const params = [];
  
  if (start_date) {
    query += ` AND u.created_at >= ?`;
    params.push(start_date);
  }
  
  if (end_date) {
    query += ` AND u.created_at <= ?`;
    params.push(end_date);
  }
  
  if (status === 'verified') {
    query += ` AND u.is_verified = true`;
  } else if (status === 'unverified') {
    query += ` AND u.is_verified = false`;
  }
  
  query += ` GROUP BY u.id ORDER BY u.created_at DESC`;
  
  try {
    const [donors] = await pool.execute(query, params);
    
    // Calculate summary statistics
    const summary = {
      total_donors: donors.length,
      verified_donors: donors.filter(d => d.is_verified).length,
      unverified_donors: donors.filter(d => !d.is_verified).length,
      total_donations: donors.reduce((sum, d) => sum + (d.total_donations || 0), 0),
      total_blood_donated: donors.reduce((sum, d) => sum + (d.total_blood_donated || 0), 0),
      active_donors: donors.filter(d => {
        if (!d.last_donation_date) return false;
        const daysSince = (new Date() - new Date(d.last_donation_date)) / (1000 * 60 * 60 * 24);
        return daysSince <= 365;
      }).length,
      blood_type_distribution: {}
    };
    
    donors.forEach(donor => {
      if (donor.blood_type && donor.rhesus) {
        const bloodGroup = `${donor.blood_type}${donor.rhesus}`;
        summary.blood_type_distribution[bloodGroup] = (summary.blood_type_distribution[bloodGroup] || 0) + 1;
      }
    });
    
    res.json({
      report_type: 'donor_report',
      generated_at: new Date(),
      parameters: { start_date, end_date, status },
      summary,
      donors
    });
  } catch (error) {
    console.error('Generate donor report error:', error);
    res.status(500).json({ error: 'Failed to generate donor report' });
  }
};

// Generate request report
const generateRequestReport = async (req, res) => {
  const { start_date, end_date, status, urgency } = req.query;
  
  let query = `
    SELECT 
      dr.*,
      u.full_name as patient_name,
      u.phone as patient_phone,
      h.name as hospital_name,
      COUNT(drsp.id) as response_count,
      SUM(CASE WHEN drsp.status = 'tersedia' THEN 1 ELSE 0 END) as available_donors
    FROM donation_requests dr
    LEFT JOIN users u ON dr.patient_id = u.id
    LEFT JOIN hospitals h ON dr.hospital_id = h.id
    LEFT JOIN donor_responses drsp ON dr.id = drsp.request_id
    WHERE 1=1
  `;
  const params = [];
  
  if (start_date) {
    query += ` AND dr.created_at >= ?`;
    params.push(start_date);
  }
  
  if (end_date) {
    query += ` AND dr.created_at <= ?`;
    params.push(end_date);
  }
  
  if (status) {
    query += ` AND dr.status = ?`;
    params.push(status);
  }
  
  if (urgency) {
    query += ` AND dr.urgency = ?`;
    params.push(urgency);
  }
  
  query += ` GROUP BY dr.id ORDER BY dr.created_at DESC`;
  
  try {
    const [requests] = await pool.execute(query, params);
    
    // Calculate summary statistics
    const summary = {
      total_requests: requests.length,
      by_status: {},
      by_urgency: {},
      by_blood_type: {},
      total_responses: 0,
      total_available_donors: 0,
      fulfillment_rate: 0
    };
    
    let fulfilledCount = 0;
    
    requests.forEach(request => {
      summary.by_status[request.status] = (summary.by_status[request.status] || 0) + 1;
      summary.by_urgency[request.urgency] = (summary.by_urgency[request.urgency] || 0) + 1;
      const bloodGroup = `${request.blood_type}${request.rhesus}`;
      summary.by_blood_type[bloodGroup] = (summary.by_blood_type[bloodGroup] || 0) + 1;
      summary.total_responses += request.response_count || 0;
      summary.total_available_donors += request.available_donors || 0;
      if (request.status === 'dipenuhi' || request.status === 'selesai') {
        fulfilledCount++;
      }
    });
    
    summary.fulfillment_rate = requests.length > 0 ? (fulfilledCount / requests.length * 100).toFixed(1) : 0;
    
    res.json({
      report_type: 'request_report',
      generated_at: new Date(),
      parameters: { start_date, end_date, status, urgency },
      summary,
      requests
    });
  } catch (error) {
    console.error('Generate request report error:', error);
    res.status(500).json({ error: 'Failed to generate request report' });
  }
};

// Generate blood stock report
const generateBloodStockReport = async (req, res) => {
  const { hospital_id } = req.query;
  
  let query = `
    SELECT 
      bs.*,
      h.name as hospital_name,
      h.city as hospital_city,
      h.province as hospital_province
    FROM blood_stock bs
    JOIN hospitals h ON bs.hospital_id = h.id
    WHERE 1=1
  `;
  const params = [];
  
  if (hospital_id) {
    query += ` AND bs.hospital_id = ?`;
    params.push(hospital_id);
  }
  
  query += ` ORDER BY h.name, bs.blood_type, bs.rhesus`;
  
  try {
    const [stock] = await pool.execute(query, params);
    
    // Calculate summary statistics
    const summary = {
      total_stock: stock.reduce((sum, s) => sum + s.quantity, 0),
      total_hospitals: new Set(stock.map(s => s.hospital_id)).size,
      by_blood_type: {},
      by_hospital: {},
      critical_stock: stock.filter(s => s.quantity < 10).length,
      low_stock: stock.filter(s => s.quantity >= 10 && s.quantity < 30).length,
      adequate_stock: stock.filter(s => s.quantity >= 30).length
    };
    
    stock.forEach(item => {
      const bloodGroup = `${item.blood_type}${item.rhesus}`;
      summary.by_blood_type[bloodGroup] = (summary.by_blood_type[bloodGroup] || 0) + item.quantity;
      
      if (!summary.by_hospital[item.hospital_name]) {
        summary.by_hospital[item.hospital_name] = {
          total: 0,
          items: 0,
          critical: 0
        };
      }
      summary.by_hospital[item.hospital_name].total += item.quantity;
      summary.by_hospital[item.hospital_name].items++;
      if (item.quantity < 10) {
        summary.by_hospital[item.hospital_name].critical++;
      }
    });
    
    res.json({
      report_type: 'blood_stock_report',
      generated_at: new Date(),
      parameters: { hospital_id },
      summary,
      stock
    });
  } catch (error) {
    console.error('Generate blood stock report error:', error);
    res.status(500).json({ error: 'Failed to generate blood stock report' });
  }
};

// Generate hospital report
const generateHospitalReport = async (req, res) => {
  const { province, city } = req.query;
  
  let query = `
    SELECT 
      h.*,
      COUNT(DISTINCT dr.id) as total_requests,
      COUNT(DISTINCT bs.id) as blood_stock_items,
      SUM(bs.quantity) as total_blood_stock,
      COUNT(DISTINCT dh.id) as total_donations
    FROM hospitals h
    LEFT JOIN donation_requests dr ON h.id = dr.hospital_id
    LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
    LEFT JOIN donation_history dh ON h.id = dh.hospital_id
    WHERE 1=1
  `;
  const params = [];
  
  if (province) {
    query += ` AND h.province = ?`;
    params.push(province);
  }
  
  if (city) {
    query += ` AND h.city = ?`;
    params.push(city);
  }
  
  query += ` GROUP BY h.id ORDER BY h.name`;
  
  try {
    const [hospitals] = await pool.execute(query, params);
    
    // Calculate summary statistics
    const summary = {
      total_hospitals: hospitals.length,
      by_province: {},
      with_blood_bank: hospitals.filter(h => h.blood_bank_available).length,
      with_emergency: hospitals.filter(h => h.emergency_available).length,
      total_blood_stock: hospitals.reduce((sum, h) => sum + (h.total_blood_stock || 0), 0),
      total_requests: hospitals.reduce((sum, h) => sum + (h.total_requests || 0), 0),
      total_donations: hospitals.reduce((sum, h) => sum + (h.total_donations || 0), 0)
    };
    
    hospitals.forEach(hospital => {
      summary.by_province[hospital.province] = (summary.by_province[hospital.province] || 0) + 1;
    });
    
    res.json({
      report_type: 'hospital_report',
      generated_at: new Date(),
      parameters: { province, city },
      summary,
      hospitals
    });
  } catch (error) {
    console.error('Generate hospital report error:', error);
    res.status(500).json({ error: 'Failed to generate hospital report' });
  }
};

// Export report as CSV
const exportReport = async (req, res) => {
  const { type } = req.params;
  const { format = 'csv' } = req.query;
  
  let data;
  let filename;
  let headers;
  
  try {
    switch(type) {
      case 'donors':
        const donorReport = await generateDonorReportInternal(req.query);
        data = donorReport.donors;
        filename = `donor_report_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['ID', 'Nama', 'Email', 'Telepon', 'Golongan Darah', 'Rhesus', 'Status Verifikasi', 'Tanggal Daftar', 'Total Donor', 'Total Darah (kantong)', 'Terakhir Donor'];
        break;
        
      case 'requests':
        const requestReport = await generateRequestReportInternal(req.query);
        data = requestReport.requests;
        filename = `request_report_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['ID', 'Kode', 'Pasien', 'Golongan Darah', 'Jumlah', 'Urgensi', 'Status', 'Rumah Sakit', 'Tanggal Dibuat', 'Jumlah Respon', 'Donor Tersedia'];
        break;
        
      case 'blood-stock':
        const stockReport = await generateBloodStockReportInternal(req.query);
        data = stockReport.stock;
        filename = `blood_stock_report_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['Rumah Sakit', 'Kota', 'Provinsi', 'Golongan Darah', 'Rhesus', 'Jumlah', 'Terakhir Update'];
        break;
        
      case 'hospitals':
        const hospitalReport = await generateHospitalReportInternal(req.query);
        data = hospitalReport.hospitals;
        filename = `hospital_report_${new Date().toISOString().split('T')[0]}.csv`;
        headers = ['ID', 'Nama', 'Alamat', 'Kota', 'Provinsi', 'Telepon', 'Stok Darah', 'Total Permintaan', 'Total Donasi'];
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }
    
    if (format === 'csv') {
      // Generate CSV
      const csvRows = [];
      csvRows.push(headers.join(','));
      
      for (const row of data) {
        const values = headers.map(header => {
          let value;
          switch(header) {
            case 'ID': value = row.id; break;
            case 'Nama': value = row.full_name; break;
            case 'Email': value = row.email; break;
            case 'Telepon': value = row.phone; break;
            case 'Golongan Darah': value = row.blood_type; break;
            case 'Rhesus': value = row.rhesus; break;
            case 'Status Verifikasi': value = row.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'; break;
            case 'Tanggal Daftar': value = row.registered_date; break;
            case 'Total Donor': value = row.total_donations; break;
            case 'Total Darah (kantong)': value = row.total_blood_donated; break;
            case 'Terakhir Donor': value = row.last_donation_date; break;
            case 'Kode': value = row.request_code; break;
            case 'Pasien': value = row.patient_name; break;
            case 'Jumlah': value = row.quantity; break;
            case 'Urgensi': value = row.urgency; break;
            case 'Status': value = row.status; break;
            case 'Rumah Sakit': value = row.hospital_name; break;
            case 'Tanggal Dibuat': value = row.created_at; break;
            case 'Jumlah Respon': value = row.response_count; break;
            case 'Donor Tersedia': value = row.available_donors; break;
            case 'Kota': value = row.hospital_city; break;
            case 'Provinsi': value = row.hospital_province; break;
            case 'Alamat': value = row.address; break;
            case 'Stok Darah': value = row.total_blood_stock; break;
            case 'Total Permintaan': value = row.total_requests; break;
            case 'Total Donasi': value = row.total_donations; break;
            default: value = '';
          }
          // Escape quotes and wrap in quotes
          const stringValue = String(value || '').replace(/"/g, '""');
          return `"${stringValue}"`;
        });
        csvRows.push(values.join(','));
      }
      
      const csv = csvRows.join('\n');
      
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      res.setHeader('Content-Length', Buffer.byteLength(csv));
      res.send(csv);
    } else {
      res.json(data);
    }
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
};

// Internal functions for generating reports without response
const generateDonorReportInternal = async (params) => {
  const { start_date, end_date, status } = params;
  
  let query = `
    SELECT 
      u.id,
      u.full_name,
      u.email,
      u.phone,
      u.blood_type,
      u.rhesus,
      u.is_verified,
      u.created_at as registered_date,
      COUNT(dh.id) as total_donations,
      SUM(dh.quantity) as total_blood_donated,
      MAX(dh.donation_date) as last_donation_date
    FROM users u
    LEFT JOIN donation_history dh ON u.id = dh.donor_id AND dh.status = 'berhasil'
    WHERE u.role = 'pendonor'
  `;
  const queryParams = [];
  
  if (start_date) {
    query += ` AND u.created_at >= ?`;
    queryParams.push(start_date);
  }
  
  if (end_date) {
    query += ` AND u.created_at <= ?`;
    queryParams.push(end_date);
  }
  
  if (status === 'verified') {
    query += ` AND u.is_verified = true`;
  } else if (status === 'unverified') {
    query += ` AND u.is_verified = false`;
  }
  
  query += ` GROUP BY u.id ORDER BY u.created_at DESC`;
  
  const [donors] = await pool.execute(query, queryParams);
  return { donors };
};

const generateRequestReportInternal = async (params) => {
  const { start_date, end_date, status, urgency } = params;
  
  let query = `
    SELECT 
      dr.*,
      u.full_name as patient_name,
      u.phone as patient_phone,
      h.name as hospital_name,
      COUNT(drsp.id) as response_count,
      SUM(CASE WHEN drsp.status = 'tersedia' THEN 1 ELSE 0 END) as available_donors
    FROM donation_requests dr
    LEFT JOIN users u ON dr.patient_id = u.id
    LEFT JOIN hospitals h ON dr.hospital_id = h.id
    LEFT JOIN donor_responses drsp ON dr.id = drsp.request_id
    WHERE 1=1
  `;
  const queryParams = [];
  
  if (start_date) {
    query += ` AND dr.created_at >= ?`;
    queryParams.push(start_date);
  }
  
  if (end_date) {
    query += ` AND dr.created_at <= ?`;
    queryParams.push(end_date);
  }
  
  if (status) {
    query += ` AND dr.status = ?`;
    queryParams.push(status);
  }
  
  if (urgency) {
    query += ` AND dr.urgency = ?`;
    queryParams.push(urgency);
  }
  
  query += ` GROUP BY dr.id ORDER BY dr.created_at DESC`;
  
  const [requests] = await pool.execute(query, queryParams);
  return { requests };
};

const generateBloodStockReportInternal = async (params) => {
  const { hospital_id } = params;
  
  let query = `
    SELECT 
      bs.*,
      h.name as hospital_name,
      h.city as hospital_city,
      h.province as hospital_province
    FROM blood_stock bs
    JOIN hospitals h ON bs.hospital_id = h.id
    WHERE 1=1
  `;
  const queryParams = [];
  
  if (hospital_id) {
    query += ` AND bs.hospital_id = ?`;
    queryParams.push(hospital_id);
  }
  
  query += ` ORDER BY h.name, bs.blood_type, bs.rhesus`;
  
  const [stock] = await pool.execute(query, queryParams);
  return { stock };
};

const generateHospitalReportInternal = async (params) => {
  const { province, city } = params;
  
  let query = `
    SELECT 
      h.*,
      COUNT(DISTINCT dr.id) as total_requests,
      COUNT(DISTINCT bs.id) as blood_stock_items,
      SUM(bs.quantity) as total_blood_stock,
      COUNT(DISTINCT dh.id) as total_donations
    FROM hospitals h
    LEFT JOIN donation_requests dr ON h.id = dr.hospital_id
    LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
    LEFT JOIN donation_history dh ON h.id = dh.hospital_id
    WHERE 1=1
  `;
  const queryParams = [];
  
  if (province) {
    query += ` AND h.province = ?`;
    queryParams.push(province);
  }
  
  if (city) {
    query += ` AND h.city = ?`;
    queryParams.push(city);
  }
  
  query += ` GROUP BY h.id ORDER BY h.name`;
  
  const [hospitals] = await pool.execute(query, queryParams);
  return { hospitals };
};

module.exports = {
  generateDonorReport,
  generateRequestReport,
  generateBloodStockReport,
  generateHospitalReport,
  exportReport
};