/**
 * Request Controller - Manajemen Permintaan Donor Darah
 * 
 * Controller ini menangani semua operasi terkait permintaan donor darah,
 * termasuk membuat permintaan, melihat permintaan, merespon permintaan,
 * dan mengelola status permintaan.
 * 
 * @module controllers/requestController
 */

const pool = require('../config/database');
const { createNotification, bulkCreateNotifications } = require('./notificationController');

/**
 * Generate unique request code
 * Format: DRM-YYYYMMDD-XXXX (DRM = DarahMu)
 * @returns {string} Unique request code
 */
const generateRequestCode = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `DRM-${dateStr}-${random}`;
};

/**
 * Validate request deadline
 * @param {string} deadline - Deadline date in YYYY-MM-DD format
 * @returns {Object} Validation result with isValid and message
 */
const validateDeadline = (deadline) => {
    if (!deadline) return { isValid: true, message: null };
    
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (isNaN(deadlineDate.getTime())) {
        return { isValid: false, message: 'Format tanggal deadline tidak valid' };
    }
    
    if (deadlineDate < today) {
        return { isValid: false, message: 'Deadline tidak boleh kurang dari tanggal hari ini' };
    }
    
    const maxDeadline = new Date();
    maxDeadline.setDate(maxDeadline.getDate() + 30);
    if (deadlineDate > maxDeadline) {
        return { isValid: false, message: 'Deadline maksimal 30 hari dari sekarang' };
    }
    
    return { isValid: true, message: null };
};

/**
 * Get request by ID
 * @param {number} requestId - Request ID
 * @returns {Promise<Object|null>} Request data or null if not found
 */
const getRequestById = async (requestId) => {
    const [requests] = await pool.execute(
        `SELECT dr.*, u.full_name as patient_name, u.phone as patient_phone,
                u.email as patient_email, h.name as hospital_name, 
                h.address as hospital_address, h.phone as hospital_phone
         FROM donation_requests dr
         LEFT JOIN users u ON dr.patient_id = u.id
         LEFT JOIN hospitals h ON dr.hospital_id = h.id
         WHERE dr.id = ?`,
        [requestId]
    );
    
    if (requests.length === 0) return null;
    return requests[0];
};

/**
 * CREATE DONATION REQUEST
 * Membuat permintaan donor darah baru
 * 
 * @route POST /api/requests
 * @access Private (Pasien only)
 */
const createRequest = async (req, res) => {
    const {
        hospital_id,
        blood_type,
        rhesus,
        quantity,
        urgency,
        deadline,
        description,
        location_lat,
        location_lng
    } = req.body;
    
    const patient_id = req.userId;
    const request_code = generateRequestCode();
    
    // VALIDATION
    const errors = [];
    
    if (!blood_type) errors.push('Golongan darah wajib diisi');
    if (!rhesus) errors.push('Rhesus wajib diisi');
    if (!quantity) errors.push('Jumlah kantong wajib diisi');
    if (quantity < 1 || quantity > 10) errors.push('Jumlah kantong harus antara 1-10');
    if (!urgency) errors.push('Tingkat urgensi wajib diisi');
    
    const deadlineValidation = validateDeadline(deadline);
    if (!deadlineValidation.isValid) errors.push(deadlineValidation.message);
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        
        // Insert request
        const [result] = await connection.execute(
            `INSERT INTO donation_requests 
             (request_code, patient_id, hospital_id, blood_type, rhesus, 
              quantity, urgency, deadline, description, location_lat, location_lng)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [request_code, patient_id, hospital_id || null, blood_type, rhesus, 
             quantity, urgency, deadline || null, description || null, 
             location_lat || null, location_lng || null]
        );
        
        const requestId = result.insertId;
        
        // Get hospital info for notification
        let hospitalName = '';
        if (hospital_id) {
            const [hospitals] = await connection.execute(
                'SELECT name FROM hospitals WHERE id = ?',
                [hospital_id]
            );
            hospitalName = hospitals[0]?.name || '';
        }
        
        // Notify donors with matching blood type
        const [donors] = await connection.execute(
            `SELECT id FROM users 
             WHERE role = 'pendonor' 
               AND blood_type = ? 
               AND rhesus = ? 
               AND is_active = true 
               AND is_verified = true`,
            [blood_type, rhesus]
        );
        
        // Create notifications for donors
        const donorIds = donors.map(d => d.id);
        if (donorIds.length > 0) {
            await bulkCreateNotifications(
                donorIds,
                '🩸 Permintaan Donor Baru',
                `Ada permintaan donor darah ${blood_type}${rhesus}${hospitalName ? ` di ${hospitalName}` : ''}. 
                 Tingkat urgensi: ${urgency === 'darurat' ? 'Gawat Darurat' : urgency === 'urgent' ? 'Urgent' : 'Biasa'}. 
                 Jumlah: ${quantity} kantong. Segera bantu!`,
                'request',
                requestId
            );
        }
        
        // Create notification for patient (confirmation)
        await createNotification(
            patient_id,
            '✅ Permintaan Donor Dibuat',
            `Permintaan donor Anda dengan kode ${request_code} berhasil dibuat. 
             Kami akan memberitahukan jika ada donor yang merespon.`,
            'system',
            requestId
        );
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Permintaan donor berhasil dibuat',
            data: {
                request_id: requestId,
                request_code: request_code,
                notified_donors: donorIds.length
            }
        });
        
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Create request error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal membuat permintaan donor',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    } finally {
        if (connection) connection.release();
    }
};

/**
 * GET ALL DONATION REQUESTS
 * Mendapatkan semua permintaan donor dengan filter
 * 
 * @route GET /api/requests
 * @access Private (All authenticated users)
 */
const getAllRequests = async (req, res) => {
    const { 
        status, 
        urgency, 
        blood_type, 
        hospital_id,
        search, 
        page = 1, 
        limit = 10 
    } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.userId;
    const userRole = req.userRole;
    
    let query = `
        SELECT dr.*, 
               u.full_name as patient_name, 
               u.phone as patient_phone,
               h.name as hospital_name, 
               h.address as hospital_address,
               (SELECT COUNT(*) FROM donor_responses WHERE request_id = dr.id) as response_count,
               (SELECT COUNT(*) FROM donor_responses WHERE request_id = dr.id AND status = 'tersedia') as available_donors
        FROM donation_requests dr
        LEFT JOIN users u ON dr.patient_id = u.id
        LEFT JOIN hospitals h ON dr.hospital_id = h.id
        WHERE 1=1
    `;
    
    const params = [];
    
    // Status filter
    if (status) {
        const statuses = status.split(',');
        const placeholders = statuses.map(() => '?').join(',');
        query += ` AND dr.status IN (${placeholders})`;
        params.push(...statuses);
    }
    
    // Urgency filter
    if (urgency) {
        query += ` AND dr.urgency = ?`;
        params.push(urgency);
    }
    
    // Blood type filter
    if (blood_type) {
        query += ` AND dr.blood_type = ?`;
        params.push(blood_type);
    }
    
    // Hospital filter
    if (hospital_id) {
        query += ` AND dr.hospital_id = ?`;
        params.push(hospital_id);
    }
    
    // Search filter (request code, hospital name, patient name)
    if (search) {
        query += ` AND (dr.request_code LIKE ? OR h.name LIKE ? OR u.full_name LIKE ?)`;
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
    }
    
    // Role-based filtering
    if (userRole === 'pendonor' && req.user.blood_type) {
        query += ` AND dr.blood_type = ? AND dr.rhesus = ?`;
        params.push(req.user.blood_type, req.user.rhesus);
    }
    
    if (userRole === 'pasien') {
        query += ` AND dr.patient_id = ?`;
        params.push(userId);
    }
    
    // Order by urgency and creation date
    query += ` ORDER BY 
        CASE dr.urgency 
            WHEN 'darurat' THEN 1 
            WHEN 'urgent' THEN 2 
            ELSE 3 
        END, 
        dr.created_at DESC 
        LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);
    
    try {
        const [requests] = await pool.execute(query, params);
        
        // Get total count for pagination
        let countQuery = `SELECT COUNT(*) as total FROM donation_requests WHERE 1=1`;
        const countParams = [];
        
        if (status) {
            const statuses = status.split(',');
            const placeholders = statuses.map(() => '?').join(',');
            countQuery += ` AND status IN (${placeholders})`;
            countParams.push(...statuses);
        }
        
        if (userRole === 'pasien') {
            countQuery += ` AND patient_id = ?`;
            countParams.push(userId);
        }
        
        const [countResult] = await pool.execute(countQuery, countParams);
        
        res.json({
            success: true,
            data: requests,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult[0].total,
                pages: Math.ceil(countResult[0].total / parseInt(limit))
            }
        });
        
    } catch (error) {
        console.error('Get all requests error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil data permintaan donor' 
        });
    }
};

/**
 * GET REQUEST BY ID
 * Mendapatkan detail permintaan donor berdasarkan ID
 * 
 * @route GET /api/requests/:id
 * @access Private (All authenticated users)
 */
const getRequestDetail = async (req, res) => {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.userRole;
    
    try {
        const request = await getRequestById(id);
        
        if (!request) {
            return res.status(404).json({ 
                success: false,
                error: 'Permintaan donor tidak ditemukan' 
            });
        }
        
        // Get donor responses
        const [responses] = await pool.execute(
            `SELECT dr.*, 
                    u.full_name as donor_name, 
                    u.blood_type, 
                    u.rhesus,
                    u.profile_photo, 
                    u.phone as donor_phone,
                    u.email as donor_email
             FROM donor_responses dr
             LEFT JOIN users u ON dr.donor_id = u.id
             WHERE dr.request_id = ?
             ORDER BY dr.responded_at DESC`,
            [id]
        );
        
        // Check if current user has responded (for donors)
        let userResponse = null;
        if (userRole === 'pendonor') {
            const userResponseData = responses.find(r => r.donor_id === userId);
            if (userResponseData) {
                userResponse = {
                    status: userResponseData.status,
                    notes: userResponseData.notes,
                    responded_at: userResponseData.responded_at
                };
            }
        }
        
        res.json({
            success: true,
            data: {
                ...request,
                responses,
                user_response: userResponse
            }
        });
        
    } catch (error) {
        console.error('Get request detail error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil detail permintaan' 
        });
    }
};

/**
 * UPDATE REQUEST STATUS
 * Memperbarui status permintaan donor
 * 
 * @route PUT /api/requests/:id/status
 * @access Private (Patient or PMI only)
 */
const updateRequestStatus = async (req, res) => {
    const { id } = req.params;
    const { status, reason } = req.body;
    const userId = req.userId;
    const userRole = req.userRole;
    
    const validStatuses = ['menunggu', 'diproses', 'dipenuhi', 'dibatalkan', 'selesai'];
    
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
            success: false,
            error: 'Status tidak valid' 
        });
    }
    
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        
        // Get request details
        const [requests] = await connection.execute(
            `SELECT dr.*, u.full_name as patient_name, u.email as patient_email
             FROM donation_requests dr
             LEFT JOIN users u ON dr.patient_id = u.id
             WHERE dr.id = ?`,
            [id]
        );
        
        if (requests.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Permintaan tidak ditemukan' 
            });
        }
        
        const request = requests[0];
        
        // Check permission
        if (userRole === 'pasien' && request.patient_id !== userId) {
            return res.status(403).json({ 
                success: false,
                error: 'Anda tidak memiliki izin untuk mengubah status permintaan ini' 
            });
        }
        
        // Update status
        await connection.execute(
            'UPDATE donation_requests SET status = ? WHERE id = ?',
            [status, id]
        );
        
        // If status is fulfilled, update fulfilled_at
        if (status === 'dipenuhi') {
            await connection.execute(
                'UPDATE donation_requests SET fulfilled_at = NOW() WHERE id = ?',
                [id]
            );
        }
        
        // Create notification for patient
        const statusMessages = {
            diproses: 'sedang diproses oleh tim kami',
            dipenuhi: 'telah terpenuhi. Terima kasih atas kesediaan para donor!',
            dibatalkan: `telah dibatalkan${reason ? ` dengan alasan: ${reason}` : ''}`,
            selesai: 'telah selesai. Semoga pasien lekas sembuh!'
        };
        
        await createNotification(
            request.patient_id,
            '📋 Status Permintaan Diperbarui',
            `Permintaan donor Anda dengan kode ${request.request_code} ${statusMessages[status] || `berubah menjadi ${status}`}`,
            'system',
            id
        );
        
        await connection.commit();
        
        res.json({
            success: true,
            message: 'Status permintaan berhasil diperbarui',
            data: { status }
        });
        
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Update request status error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal memperbarui status permintaan' 
        });
    } finally {
        if (connection) connection.release();
    }
};

/**
 * RESPOND TO DONATION REQUEST
 * Pendonor merespon permintaan donor
 * 
 * @route POST /api/requests/:request_id/respond
 * @access Private (Donor only)
 */
const respondToRequest = async (req, res) => {
    const { request_id } = req.params;
    const { status, notes } = req.body;
    const donor_id = req.userId;
    const donor_name = req.user.full_name;
    
    const validStatuses = ['tersedia', 'pertimbangan', 'tidak_tersedia'];
    
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
            success: false,
            error: 'Status respon tidak valid' 
        });
    }
    
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        
        // Check if request exists and is still waiting
        const [requests] = await connection.execute(
            `SELECT dr.*, u.full_name as patient_name, u.email as patient_email
             FROM donation_requests dr
             LEFT JOIN users u ON dr.patient_id = u.id
             WHERE dr.id = ?`,
            [request_id]
        );
        
        if (requests.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Permintaan donor tidak ditemukan' 
            });
        }
        
        const request = requests[0];
        
        if (request.status !== 'menunggu' && request.status !== 'diproses') {
            return res.status(400).json({ 
                success: false,
                error: 'Permintaan ini sudah tidak dapat direspon lagi' 
            });
        }
        
        // Check if donor already responded
        const [existing] = await connection.execute(
            'SELECT id, status FROM donor_responses WHERE request_id = ? AND donor_id = ?',
            [request_id, donor_id]
        );
        
        if (existing.length > 0) {
            // Update existing response
            await connection.execute(
                `UPDATE donor_responses 
                 SET status = ?, notes = ?, responded_at = NOW() 
                 WHERE request_id = ? AND donor_id = ?`,
                [status, notes || null, request_id, donor_id]
            );
        } else {
            // Insert new response
            await connection.execute(
                `INSERT INTO donor_responses (request_id, donor_id, status, notes)
                 VALUES (?, ?, ?, ?)`,
                [request_id, donor_id, status, notes || null]
            );
        }
        
        // Create notification for patient
        const statusMessages = {
            tersedia: 'tersedia untuk membantu donor darah Anda',
            pertimbangan: 'sedang mempertimbangkan untuk membantu donor darah Anda',
            tidak_tersedia: 'tidak dapat membantu donor darah Anda saat ini'
        };
        
        await createNotification(
            request.patient_id,
            '💪 Respon Donor Baru',
            `${donor_name} dengan golongan darah ${req.user.blood_type}${req.user.rhesus} ${statusMessages[status]}`,
            'response',
            request_id
        );
        
        await connection.commit();
        
        res.json({
            success: true,
            message: 'Respon berhasil dikirim',
            data: {
                request_id: parseInt(request_id),
                donor_id,
                status,
                responded_at: new Date()
            }
        });
        
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Respond to request error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengirim respon' 
        });
    } finally {
        if (connection) connection.release();
    }
};

/**
 * GET NEARBY REQUESTS FOR DONORS
 * Mendapatkan permintaan donor terdekat berdasarkan lokasi
 * 
 * @route GET /api/requests/nearby
 * @access Private (Donor only)
 */
const getNearbyRequests = async (req, res) => {
    const { lat, lng, radius = 50, limit = 20 } = req.query;
    const donor_blood_type = req.user.blood_type;
    const donor_rhesus = req.user.rhesus;
    
    if (!lat || !lng) {
        return res.status(400).json({ 
            success: false,
            error: 'Koordinat lokasi diperlukan' 
        });
    }
    
    try {
        const [requests] = await pool.execute(
            `SELECT dr.*, 
                    u.full_name as patient_name,
                    h.name as hospital_name,
                    h.address as hospital_address,
                    (6371 * ACOS(COS(RADIANS(?)) * COS(RADIANS(dr.location_lat)) * 
                     COS(RADIANS(dr.location_lng) - RADIANS(?)) + 
                     SIN(RADIANS(?)) * SIN(RADIANS(dr.location_lat)))) AS distance
             FROM donation_requests dr
             LEFT JOIN users u ON dr.patient_id = u.id
             LEFT JOIN hospitals h ON dr.hospital_id = h.id
             WHERE dr.blood_type = ? 
               AND dr.rhesus = ?
               AND dr.status = 'menunggu'
               AND dr.location_lat IS NOT NULL 
               AND dr.location_lng IS NOT NULL
             HAVING distance <= ?
             ORDER BY 
               CASE dr.urgency 
                 WHEN 'darurat' THEN 1 
                 WHEN 'urgent' THEN 2 
                 ELSE 3 
               END,
               distance ASC
             LIMIT ?`,
            [lat, lng, lat, donor_blood_type, donor_rhesus, radius, parseInt(limit)]
        );
        
        res.json({
            success: true,
            data: requests,
            count: requests.length
        });
        
    } catch (error) {
        console.error('Get nearby requests error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil permintaan terdekat' 
        });
    }
};

/**
 * GET MY REQUESTS (FOR PATIENTS)
 * Mendapatkan semua permintaan milik pasien yang login
 * 
 * @route GET /api/requests/my-requests
 * @access Private (Patient only)
 */
const getMyRequests = async (req, res) => {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const patient_id = req.userId;
    
    let query = `
        SELECT dr.*, 
               h.name as hospital_name,
               (SELECT COUNT(*) FROM donor_responses WHERE request_id = dr.id) as response_count,
               (SELECT COUNT(*) FROM donor_responses WHERE request_id = dr.id AND status = 'tersedia') as available_donors
        FROM donation_requests dr
        LEFT JOIN hospitals h ON dr.hospital_id = h.id
        WHERE dr.patient_id = ?
    `;
    const params = [patient_id];
    
    if (status) {
        query += ` AND dr.status = ?`;
        params.push(status);
    }
    
    query += ` ORDER BY dr.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);
    
    try {
        const [requests] = await pool.execute(query, params);
        
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as total FROM donation_requests WHERE patient_id = ?`,
            [patient_id]
        );
        
        res.json({
            success: true,
            data: requests,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult[0].total,
                pages: Math.ceil(countResult[0].total / parseInt(limit))
            }
        });
        
    } catch (error) {
        console.error('Get my requests error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil data permintaan Anda' 
        });
    }
};

/**
 * GET MY RESPONSES (FOR DONORS)
 * Mendapatkan semua respon yang diberikan donor
 * 
 * @route GET /api/requests/my-responses
 * @access Private (Donor only)
 */
const getMyResponses = async (req, res) => {
    const donor_id = req.userId;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    try {
        const [responses] = await pool.execute(
            `SELECT dr.*, 
                    r.request_code, 
                    r.blood_type, 
                    r.rhesus, 
                    r.quantity, 
                    r.urgency, 
                    r.status as request_status,
                    r.created_at as request_created_at,
                    h.name as hospital_name,
                    u.full_name as patient_name,
                    u.phone as patient_phone
             FROM donor_responses dr
             JOIN donation_requests r ON dr.request_id = r.id
             LEFT JOIN hospitals h ON r.hospital_id = h.id
             LEFT JOIN users u ON r.patient_id = u.id
             WHERE dr.donor_id = ?
             ORDER BY dr.responded_at DESC
             LIMIT ? OFFSET ?`,
            [donor_id, parseInt(limit), offset]
        );
        
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM donor_responses WHERE donor_id = ?',
            [donor_id]
        );
        
        res.json({
            success: true,
            data: responses,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult[0].total,
                pages: Math.ceil(countResult[0].total / parseInt(limit))
            }
        });
        
    } catch (error) {
        console.error('Get my responses error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil data respon Anda' 
        });
    }
};

// Di Backend (Controller)
exports.handleAction = async (req, res) => {
  const { id } = req.params; // ID Permintaan
  const { status, donor_id } = req.body; // status: 'agreed' atau 'rejected'

  try {
    await pool.query(
      'UPDATE blood_requests SET status = ? WHERE id = ?',
      [status, id]
    );
    res.json({ success: true, message: `Status diperbarui menjadi ${status}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * CANCEL REQUEST
 * Membatalkan permintaan donor (hanya oleh pembuat)
 * 
 * @route DELETE /api/requests/:id
 * @access Private (Patient only)
 */
const cancelRequest = async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.userId;
    
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        
        // Get request details
        const [requests] = await connection.execute(
            `SELECT * FROM donation_requests WHERE id = ?`,
            [id]
        );
        
        if (requests.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Permintaan tidak ditemukan' 
            });
        }
        
        const request = requests[0];
        
        // Check if user is the owner
        if (request.patient_id !== userId) {
            return res.status(403).json({ 
                success: false,
                error: 'Anda tidak memiliki izin untuk membatalkan permintaan ini' 
            });
        }
        
        // Check if request can be cancelled
        if (request.status !== 'menunggu' && request.status !== 'diproses') {
            return res.status(400).json({ 
                success: false,
                error: 'Permintaan sudah tidak dapat dibatalkan' 
            });
        }
        
        // Update status to cancelled
        await connection.execute(
            'UPDATE donation_requests SET status = "dibatalkan" WHERE id = ?',
            [id]
        );
        
        await connection.commit();
        
        res.json({
            success: true,
            message: 'Permintaan donor berhasil dibatalkan'
        });
        
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Cancel request error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal membatalkan permintaan' 
        });
    } finally {
        if (connection) connection.release();
    }
};

/**
 * GET REQUEST STATISTICS
 * Mendapatkan statistik permintaan donor
 * 
 * @route GET /api/requests/statistics
 * @access Private (PMI only)
 */
const getRequestStatistics = async (req, res) => {
    try {
        // Today's statistics
        const [todayStats] = await pool.execute(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN urgency = 'darurat' THEN 1 ELSE 0 END) as emergency,
                SUM(CASE WHEN urgency = 'urgent' THEN 1 ELSE 0 END) as urgent,
                SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) as pending
             FROM donation_requests
             WHERE DATE(created_at) = CURDATE()`
        );
        
        // Weekly statistics
        const [weeklyStats] = await pool.execute(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status IN ('dipenuhi', 'selesai') THEN 1 ELSE 0 END) as fulfilled,
                ROUND(AVG(TIMESTAMPDIFF(HOUR, created_at, fulfilled_at)), 2) as avg_response_hours
             FROM donation_requests
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
        );
        
        // Statistics by blood type
        const [byBloodType] = await pool.execute(
            `SELECT 
                CONCAT(blood_type, rhesus) as blood_group,
                COUNT(*) as total,
                SUM(CASE WHEN status IN ('dipenuhi', 'selesai') THEN 1 ELSE 0 END) as fulfilled
             FROM donation_requests
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             GROUP BY blood_type, rhesus`
        );
        
        res.json({
            success: true,
            data: {
                today: todayStats[0],
                weekly: weeklyStats[0],
                by_blood_type: byBloodType
            }
        });
        
    } catch (error) {
        console.error('Get request statistics error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Gagal mengambil statistik permintaan' 
        });
    }
};

module.exports = {
    createRequest,
    getAllRequests,
    getRequestDetail,
    updateRequestStatus,
    respondToRequest,
    getNearbyRequests,
    getMyRequests,
    getMyResponses,
    cancelRequest,
    getRequestStatistics,
    getRequestById
};

