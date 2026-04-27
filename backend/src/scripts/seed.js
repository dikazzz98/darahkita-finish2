const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const dotenv = require('dotenv');

dotenv.config();

const seedData = async () => {
  console.log('🌱 Seeding database...');
  
  try {
    // Hash password for demo accounts
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Seed users
    const users = [
      { email: 'pasien@darahmu.com', password: hashedPassword, full_name: 'Budi Santoso', role: 'pasien', blood_type: 'A', rhesus: '+', is_verified: true },
      { email: 'pendonor@darahmu.com', password: hashedPassword, full_name: 'Siti Rahayu', role: 'pendonor', blood_type: 'O', rhesus: '+', is_verified: true },
      { email: 'sukarelawan@darahmu.com', password: hashedPassword, full_name: 'Ahmad Wijaya', role: 'sukarelawan', is_verified: true },
      { email: 'pmi@darahmu.com', password: hashedPassword, full_name: 'Dr. Indah Permata', role: 'pmi', is_verified: true },
      { email: 'dokter@darahmu.com', password: hashedPassword, full_name: 'Dr. Andi Prakoso', role: 'dokter', specialization: 'Dokter Umum', is_verified: true }
    ];
    
    for (const user of users) {
      await pool.execute(
        `INSERT INTO users (email, password, full_name, role, blood_type, rhesus, is_verified, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
        [user.email, user.password, user.full_name, user.role, user.blood_type || null, user.rhesus || null, user.is_verified, true]
      );
    }
    console.log('✅ Users seeded');
    
    // Seed hospitals
    const hospitals = [
      { name: 'RSUP Dr. Cipto Mangunkusumo', address: 'Jl. Pangeran Diponegoro No.71, Jakarta Pusat', province: 'DKI Jakarta', city: 'Jakarta Pusat', latitude: -6.200000, longitude: 106.850000, phone: '021-31902244' },
      { name: 'RS Pusat Pertamina', address: 'Jl. Kyai Maja No.43, Jakarta Selatan', province: 'DKI Jakarta', city: 'Jakarta Selatan', latitude: -6.250000, longitude: 106.800000, phone: '021-7260001' },
      { name: 'RS Siloam Semanggi', address: 'Jl. Garnisun Dalam No.2-3, Jakarta Selatan', province: 'DKI Jakarta', city: 'Jakarta Selatan', latitude: -6.220000, longitude: 106.820000, phone: '021-29966888' }
    ];
    
    for (const hospital of hospitals) {
      await pool.execute(
        `INSERT INTO hospitals (name, address, province, city, latitude, longitude, phone, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [hospital.name, hospital.address, hospital.province, hospital.city, hospital.latitude, hospital.longitude, hospital.phone, true]
      );
    }
    console.log('✅ Hospitals seeded');
    
    // Seed blood stock
    const bloodTypes = ['A', 'B', 'AB', 'O'];
    const rhesusTypes = ['+', '-'];
    
    for (let i = 1; i <= 3; i++) {
      for (const bloodType of bloodTypes) {
        for (const rhesus of rhesusTypes) {
          const quantity = Math.floor(Math.random() * 100) + 20;
          await pool.execute(
            `INSERT INTO blood_stock (hospital_id, blood_type, rhesus, quantity, minimum_stock)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
            [i, bloodType, rhesus, quantity, 10]
          );
        }
      }
    }
    console.log('✅ Blood stock seeded');
    
    console.log('🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Seeding error:', error);
  } finally {
    await pool.end();
  }
};

seedData();