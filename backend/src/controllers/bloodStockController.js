const pool = require('../config/database');

// Get blood stock for all hospitals or specific hospital
const getBloodStock = async (req, res) => {
  const { hospital_id } = req.query;
  
  let query = `
    SELECT bs.*, h.name as hospital_name, h.city as hospital_city, h.province as hospital_province
    FROM blood_stock bs
    LEFT JOIN hospitals h ON bs.hospital_id = h.id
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
    res.json(stock);
  } catch (error) {
    console.error('Get blood stock error:', error);
    res.status(500).json({ error: 'Failed to get blood stock' });
  }
};

const getBloodStockStatistics = async (req, res) => {
  try {
    const [statistics] = await pool.execute(
      `SELECT 
         blood_type, rhesus,
         SUM(quantity) as total_quantity,
         COUNT(DISTINCT hospital_id) as hospitals_with_stock,
         SUM(CASE WHEN quantity < 10 THEN 1 ELSE 0 END) as critical_hospitals,
         AVG(quantity) as average_quantity
       FROM blood_stock
       GROUP BY blood_type, rhesus
       ORDER BY blood_type, rhesus`
    );
    
    const [totalStock] = await pool.execute(
      'SELECT SUM(quantity) as total FROM blood_stock'
    );
    
    const [criticalAlert] = await pool.execute(
      `SELECT COUNT(*) as count 
       FROM blood_stock 
       WHERE quantity < 10`
    );
    
    res.json({
      statistics,
      totalStock: totalStock[0].total || 0,
      criticalCount: criticalAlert[0].count
    });
  } catch (error) {
    console.error('Get blood stock statistics error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

const getCriticalStock = async (req, res) => {
  try {
    const [critical] = await pool.execute(
      `SELECT bs.*, h.name as hospital_name, h.city as hospital_city, 
              h.phone as hospital_phone, h.address as hospital_address
       FROM blood_stock bs
       LEFT JOIN hospitals h ON bs.hospital_id = h.id
       WHERE bs.quantity < bs.minimum_stock
       ORDER BY bs.quantity ASC`
    );
    
    res.json(critical);
  } catch (error) {
    console.error('Get critical stock error:', error);
    res.status(500).json({ error: 'Failed to get critical stock' });
  }
};

// Add new blood stock entry
const addBloodStock = async (req, res) => {
  const { hospital_id, blood_type, rhesus, quantity, minimum_stock } = req.body;
  const userId = req.userId;
  
  if (!hospital_id || !blood_type || !rhesus) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const [existing] = await pool.execute(
      'SELECT id FROM blood_stock WHERE hospital_id = ? AND blood_type = ? AND rhesus = ?',
      [hospital_id, blood_type, rhesus]
    );
    
    if (existing.length > 0) {
      await pool.execute(
        'UPDATE blood_stock SET quantity = quantity + ?, minimum_stock = ?, updated_by = ? WHERE id = ?',
        [quantity || 0, minimum_stock || 10, userId, existing[0].id]
      );
    } else {
      await pool.execute(
        `INSERT INTO blood_stock (hospital_id, blood_type, rhesus, quantity, minimum_stock, updated_by)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [hospital_id, blood_type, rhesus, quantity || 0, minimum_stock || 10, userId]
      );
    }
    
    res.status(201).json({ message: 'Blood stock updated successfully' });
  } catch (error) {
    console.error('Add blood stock error:', error);
    res.status(500).json({ error: 'Failed to update blood stock' });
  }
};

const updateBloodStock = async (req, res) => {
  const { id } = req.params;
  const { quantity, minimum_stock } = req.body;
  const userId = req.userId;
  
  try {
    const [result] = await pool.execute(
      'UPDATE blood_stock SET quantity = ?, minimum_stock = ?, updated_by = ? WHERE id = ?',
      [quantity, minimum_stock || 10, userId, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Blood stock entry not found' });
    }
    
    const [stock] = await pool.execute(
      'SELECT quantity, minimum_stock, hospital_id, blood_type, rhesus FROM blood_stock WHERE id = ?',
      [id]
    );
    
    if (stock[0] && stock[0].quantity < stock[0].minimum_stock) {
      const [pmiUsers] = await pool.execute(
        'SELECT id FROM users WHERE role = "pmi" AND is_active = true'
      );
      
      for (const pmi of pmiUsers) {
        await pool.execute(
          `INSERT INTO notifications (user_id, title, message, type, related_id)
           VALUES (?, ?, ?, ?, ?)`,
          [pmi.id, 'Alert Stok Darah Kritis',
           `Stok darah ${stock[0].blood_type}${stock[0].rhesus} di rumah sakit ID ${stock[0].hospital_id} berada di bawah batas minimal (${stock[0].quantity} kantong)`,
           'stock_alert', id]
        );
      }
    }
    
    res.json({ message: 'Blood stock updated successfully' });
  } catch (error) {
    console.error('Update blood stock error:', error);
    res.status(500).json({ error: 'Failed to update blood stock' });
  }
};

const deleteBloodStock = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await pool.execute(
      'DELETE FROM blood_stock WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Blood stock entry not found' });
    }
    
    res.json({ message: 'Blood stock deleted successfully' });
  } catch (error) {
    console.error('Delete blood stock error:', error);
    res.status(500).json({ error: 'Failed to delete blood stock' });
  }
};

const getBloodStockHistory = async (req, res) => {
  const { id } = req.params;
  const { limit = 50 } = req.query;
  
  try {
    const [history] = await pool.execute(
      `SELECT bsh.*, u.full_name as changed_by_name
       FROM blood_stock_history bsh
       LEFT JOIN users u ON bsh.changed_by = u.id
       WHERE bsh.blood_stock_id = ?
       ORDER BY bsh.created_at DESC
       LIMIT ?`,
      [id, parseInt(limit)]
    );
    
    res.json(history);
  } catch (error) {
    console.error('Get blood stock history error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
};

const getStockByHospital = async (req, res) => {
  const { hospital_id } = req.params;
  
  try {
    const [stock] = await pool.execute(
      `SELECT bs.*, h.name as hospital_name
       FROM blood_stock bs
       JOIN hospitals h ON bs.hospital_id = h.id
       WHERE bs.hospital_id = ?
       ORDER BY bs.blood_type, bs.rhesus`,
      [hospital_id]
    );
    
    res.json(stock);
  } catch (error) {
    console.error('Get stock by hospital error:', error);
    res.status(500).json({ error: 'Failed to get stock' });
  }
};

module.exports = {
  getBloodStock,
  getBloodStockStatistics,
  getCriticalStock,
  addBloodStock,
  updateBloodStock,
  deleteBloodStock,
  getBloodStockHistory,
  getStockByHospital
};