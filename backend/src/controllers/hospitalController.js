const pool = require('../config/database');

// Get all hospitals
const getAllHospitals = async (req, res) => {
  const { page = 1, limit = 20, city, province, search } = req.query;
  const offset = (page - 1) * limit;
  
  let query = `
    SELECT h.*, 
           GROUP_CONCAT(CONCAT(bs.blood_type, bs.rhesus, ':', bs.quantity) SEPARATOR '|') as blood_stock,
           COUNT(DISTINCT dr.id) as total_requests,
           COUNT(DISTINCT dh.id) as total_donations
    FROM hospitals h
    LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
    LEFT JOIN donation_requests dr ON h.id = dr.hospital_id
    LEFT JOIN donation_history dh ON h.id = dh.hospital_id
    WHERE h.is_active = true
  `;
  const params = [];
  
  if (city) {
    query += ` AND h.city LIKE ?`;
    params.push(`%${city}%`);
  }
  
  if (province) {
    query += ` AND h.province LIKE ?`;
    params.push(`%${province}%`);
  }
  
  if (search) {
    query += ` AND (h.name LIKE ? OR h.address LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  
  query += ` GROUP BY h.id ORDER BY h.name ASC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  try {
    const [hospitals] = await pool.execute(query, params);
    
    // Parse blood stock data
    const parsedHospitals = hospitals.map(hospital => ({
      ...hospital,
      blood_stock: hospital.blood_stock ? hospital.blood_stock.split('|').map(stock => {
        const [type, quantity] = stock.split(':');
        return {
          blood_type: type.charAt(0),
          rhesus: type.charAt(1),
          quantity: parseInt(quantity)
        };
      }) : []
    }));
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM hospitals WHERE is_active = true';
    const countParams = [];
    
    if (city) {
      countQuery += ` AND city LIKE ?`;
      countParams.push(`%${city}%`);
    }
    
    if (province) {
      countQuery += ` AND province LIKE ?`;
      countParams.push(`%${province}%`);
    }
    
    const [countResult] = await pool.execute(countQuery, countParams);
    
    res.json({
      hospitals: parsedHospitals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get all hospitals error:', error);
    res.status(500).json({ error: 'Failed to get hospitals' });
  }
};

// Get nearest hospitals
const getNearestHospitals = async (req, res) => {
  const { latitude, longitude, radius = 50 } = req.body;
  
  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'Location coordinates required' });
  }
  
  try {
    const [hospitals] = await pool.execute(
      `SELECT h.*, 
              (6371 * acos(cos(radians(?)) * cos(radians(h.latitude)) * 
               cos(radians(h.longitude) - radians(?)) + 
               sin(radians(?)) * sin(radians(h.latitude)))) AS distance,
              GROUP_CONCAT(CONCAT(bs.blood_type, bs.rhesus, ':', bs.quantity) SEPARATOR '|') as blood_stock
       FROM hospitals h
       LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
       WHERE h.latitude IS NOT NULL AND h.longitude IS NOT NULL AND h.is_active = true
       GROUP BY h.id
       HAVING distance <= ?
       ORDER BY distance ASC`,
      [latitude, longitude, latitude, radius]
    );
    
    const parsedHospitals = hospitals.map(hospital => ({
      ...hospital,
      distance: Math.round(hospital.distance * 10) / 10,
      blood_stock: hospital.blood_stock ? hospital.blood_stock.split('|').map(stock => {
        const [type, quantity] = stock.split(':');
        return {
          blood_type: type.charAt(0),
          rhesus: type.charAt(1),
          quantity: parseInt(quantity)
        };
      }) : []
    }));
    
    res.json(parsedHospitals);
  } catch (error) {
    console.error('Get nearest hospitals error:', error);
    res.status(500).json({ error: 'Failed to get nearest hospitals' });
  }
};

// Get hospital by ID
const getHospitalById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [hospitals] = await pool.execute(
      `SELECT h.*, 
              GROUP_CONCAT(CONCAT(bs.blood_type, bs.rhesus, ':', bs.quantity) SEPARATOR '|') as blood_stock,
              COUNT(DISTINCT dr.id) as total_requests,
              COUNT(DISTINCT dh.id) as total_donations
       FROM hospitals h
       LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
       LEFT JOIN donation_requests dr ON h.id = dr.hospital_id
       LEFT JOIN donation_history dh ON h.id = dh.hospital_id
       WHERE h.id = ?
       GROUP BY h.id`,
      [id]
    );
    
    if (hospitals.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }
    
    const hospital = {
      ...hospitals[0],
      blood_stock: hospitals[0].blood_stock ? hospitals[0].blood_stock.split('|').map(stock => {
        const [type, quantity] = stock.split(':');
        return {
          blood_type: type.charAt(0),
          rhesus: type.charAt(1),
          quantity: parseInt(quantity)
        };
      }) : []
    };
    
    res.json(hospital);
  } catch (error) {
    console.error('Get hospital by id error:', error);
    res.status(500).json({ error: 'Failed to get hospital' });
  }
};

// Create hospital (PMI only)
const createHospital = async (req, res) => {
  const { name, address, province, city, latitude, longitude, phone, email, blood_bank_available, emergency_available } = req.body;
  
  if (!name || !address || !province || !city) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const [result] = await pool.execute(
      `INSERT INTO hospitals (name, address, province, city, latitude, longitude, phone, email, blood_bank_available, emergency_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, address, province, city, latitude || null, longitude || null, phone || null, email || null, blood_bank_available !== false, emergency_available !== false]
    );
    
    res.status(201).json({
      message: 'Hospital created successfully',
      hospital_id: result.insertId
    });
  } catch (error) {
    console.error('Create hospital error:', error);
    res.status(500).json({ error: 'Failed to create hospital' });
  }
};

// Update hospital (PMI only)
const updateHospital = async (req, res) => {
  const { id } = req.params;
  const { name, address, province, city, latitude, longitude, phone, email, blood_bank_available, emergency_available } = req.body;
  
  try {
    const [result] = await pool.execute(
      `UPDATE hospitals SET 
        name = ?, address = ?, province = ?, city = ?, 
        latitude = ?, longitude = ?, phone = ?, email = ?,
        blood_bank_available = ?, emergency_available = ?
       WHERE id = ?`,
      [name, address, province, city, latitude || null, longitude || null, phone || null, email || null, blood_bank_available !== false, emergency_available !== false, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }
    
    res.json({ message: 'Hospital updated successfully' });
  } catch (error) {
    console.error('Update hospital error:', error);
    res.status(500).json({ error: 'Failed to update hospital' });
  }
};

// Delete hospital (PMI only)
const deleteHospital = async (req, res) => {
  const { id } = req.params;
  
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    
    // Check if hospital has blood stock
    const [stock] = await connection.execute(
      'SELECT COUNT(*) as count FROM blood_stock WHERE hospital_id = ?',
      [id]
    );
    
    if (stock[0].count > 0) {
      await connection.execute('DELETE FROM blood_stock WHERE hospital_id = ?', [id]);
    }
    
    // Soft delete (set inactive) instead of hard delete
    const [result] = await connection.execute(
      'UPDATE hospitals SET is_active = false WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }
    
    await connection.commit();
    res.json({ message: 'Hospital deleted successfully' });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Delete hospital error:', error);
    res.status(500).json({ error: 'Failed to delete hospital' });
  } finally {
    if (connection) connection.release();
  }
};

// Search hospitals
const searchHospitals = async (req, res) => {
  const { q, blood_type, city, province } = req.query;
  
  let query = `
    SELECT h.*, 
           GROUP_CONCAT(CONCAT(bs.blood_type, bs.rhesus, ':', bs.quantity) SEPARATOR '|') as blood_stock
    FROM hospitals h
    LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
    WHERE h.is_active = true
  `;
  const params = [];
  
  if (q) {
    query += ` AND (h.name LIKE ? OR h.address LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`);
  }
  
  if (blood_type) {
    query += ` AND bs.blood_type = ? AND bs.quantity > 0`;
    params.push(blood_type);
  }
  
  if (city) {
    query += ` AND h.city LIKE ?`;
    params.push(`%${city}%`);
  }
  
  if (province) {
    query += ` AND h.province LIKE ?`;
    params.push(`%${province}%`);
  }
  
  query += ` GROUP BY h.id ORDER BY h.name`;
  
  try {
    const [hospitals] = await pool.execute(query, params);
    
    const parsedHospitals = hospitals.map(hospital => ({
      ...hospital,
      blood_stock: hospital.blood_stock ? hospital.blood_stock.split('|').map(stock => {
        const [type, quantity] = stock.split(':');
        return {
          blood_type: type.charAt(0),
          rhesus: type.charAt(1),
          quantity: parseInt(quantity)
        };
      }) : []
    }));
    
    res.json(parsedHospitals);
  } catch (error) {
    console.error('Search hospitals error:', error);
    res.status(500).json({ error: 'Failed to search hospitals' });
  }
};

// Get hospital statistics
const getHospitalStatistics = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [stats] = await pool.execute(
      `SELECT 
         h.id, h.name,
         COUNT(DISTINCT bs.id) as blood_stock_count,
         SUM(bs.quantity) as total_blood_stock,
         COUNT(DISTINCT dr.id) as total_requests,
         SUM(CASE WHEN dr.status = 'dipenuhi' THEN 1 ELSE 0 END) as fulfilled_requests,
         COUNT(DISTINCT dh.id) as total_donations,
         SUM(dh.quantity) as total_blood_donated
       FROM hospitals h
       LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
       LEFT JOIN donation_requests dr ON h.id = dr.hospital_id
       LEFT JOIN donation_history dh ON h.id = dh.hospital_id
       WHERE h.id = ?
       GROUP BY h.id`,
      [id]
    );
    
    if (stats.length === 0) {
      return res.status(404).json({ error: 'Hospital not found' });
    }
    
    res.json(stats[0]);
  } catch (error) {
    console.error('Get hospital statistics error:', error);
    res.status(500).json({ error: 'Failed to get hospital statistics' });
  }
};

module.exports = {
  getAllHospitals,
  getNearestHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
  searchHospitals,
  getHospitalStatistics
};