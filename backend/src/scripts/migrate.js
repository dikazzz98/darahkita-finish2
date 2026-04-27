const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

const runMigration = async () => {
  console.log('📦 Running database migrations...');
  
  try {
    // Read schema file
    const schemaPath = path.join(__dirname, '../models/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split queries (simple split - for production use a proper migration tool)
    const queries = schema.split(';').filter(q => q.trim().length > 0);
    
    let connection;
    try {
      connection = await pool.getConnection();
      
      for (const query of queries) {
        if (query.trim()) {
          await connection.query(query);
        }
      }
      
      console.log('✅ Database migration completed successfully!');
    } finally {
      if (connection) connection.release();
    }
    
  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runMigration();