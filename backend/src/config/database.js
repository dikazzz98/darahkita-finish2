const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'darahmu',
  port: parseInt(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_POOL_MAX) || 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  multipleStatements: false,
  timezone: '+07:00',
  dateStrings: true
};

const pool = mysql.createPool(dbConfig);

// Test connection
const testConnection = async () => {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.ping();
    console.log('✅ Database connected successfully');
    console.log(`   Host: ${dbConfig.host}`);
    console.log(`   Database: ${dbConfig.database}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('   Please check your database configuration in .env file');
    return false;
  } finally {
    if (connection) connection.release();
  }
};

const executeQuery = async (query, params = [], retries = 3) => {
  let lastError;
  for (let i = 0; i < retries; i++) {
    let connection;
    try {
      connection = await pool.getConnection();
      const [rows] = await connection.execute(query, params);
      return rows;
    } catch (error) {
      lastError = error;
      console.error(`Query execution error (attempt ${i + 1}/${retries}):`, error.message);
      if (error.code === 'PROTOCOL_CONNECTION_LOST') {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        continue;
      }
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }
  throw lastError;
};

const beginTransaction = async () => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  return connection;
};

const commitTransaction = async (connection) => {
  await connection.commit();
  connection.release();
};

const rollbackTransaction = async (connection) => {
  await connection.rollback();
  connection.release();
};

const getPoolStats = () => {
  return {
    totalConnections: pool.pool._allConnections?.length || 0,
    freeConnections: pool.pool._freeConnections?.length || 0,
    queueLength: pool.pool._connectionQueue?.length || 0
  };
};

const closePool = async () => {
  try {
    await pool.end();
    console.log('✅ Database pool closed successfully');
  } catch (error) {
    console.error('❌ Error closing database pool:', error);
  }
};

const healthCheck = async () => {
  try {
    const [result] = await pool.execute('SELECT 1 as health');
    return { status: 'healthy', timestamp: new Date(), result: result[0].health };
  } catch (error) {
    return { status: 'unhealthy', error: error.message, timestamp: new Date() };
  }
};

const logSlowQuery = (query, duration) => {
  const slowQueryThreshold = 1000;
  if (duration > slowQueryThreshold) {
    const logMessage = `[SLOW QUERY] ${duration}ms - ${query.substring(0, 200)}`;
    console.warn(logMessage);
    const logPath = path.join(__dirname, '../../logs/slow-queries.log');
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${logMessage}\n`);
  }
};

module.exports = {
  pool,
  testConnection,
  executeQuery,
  beginTransaction,
  commitTransaction,
  rollbackTransaction,
  getPoolStats,
  closePool,
  healthCheck,
  logSlowQuery
};