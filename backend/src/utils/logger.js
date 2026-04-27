const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

// Current log level from environment
const currentLevel = levels[process.env.LOG_LEVEL || 'info'];

// Get current timestamp
const getTimestamp = () => {
  return new Date().toISOString();
};

// Write to file
const writeToFile = (level, message, data = null) => {
  const date = new Date();
  const filename = `${date.toISOString().split('T')[0]}.log`;
  const filepath = path.join(logsDir, filename);
  
  const logEntry = {
    timestamp: getTimestamp(),
    level,
    message,
    data: data ? (typeof data === 'object' ? JSON.stringify(data) : data) : null
  };
  
  const logString = JSON.stringify(logEntry) + '\n';
  
  fs.appendFile(filepath, logString, (err) => {
    if (err) console.error('Error writing to log file:', err);
  });
};

// Console logger with colors
const consoleLog = (level, message, data = null) => {
  const colors = {
    error: '\x1b[31m', // red
    warn: '\x1b[33m',  // yellow
    info: '\x1b[36m',  // cyan
    debug: '\x1b[32m'  // green
  };
  
  const reset = '\x1b[0m';
  const color = colors[level] || colors.info;
  
  console.log(`${color}[${getTimestamp()}] [${level.toUpperCase()}] ${message}${reset}`);
  if (data) {
    console.log(data);
  }
};

// Logger methods
const logger = {
  error: (message, data = null) => {
    if (currentLevel >= levels.error) {
      consoleLog('error', message, data);
      writeToFile('error', message, data);
    }
  },
  
  warn: (message, data = null) => {
    if (currentLevel >= levels.warn) {
      consoleLog('warn', message, data);
      writeToFile('warn', message, data);
    }
  },
  
  info: (message, data = null) => {
    if (currentLevel >= levels.info) {
      consoleLog('info', message, data);
      writeToFile('info', message, data);
    }
  },
  
  debug: (message, data = null) => {
    if (currentLevel >= levels.debug) {
      consoleLog('debug', message, data);
      writeToFile('debug', message, data);
    }
  },
  
  // Request logger middleware
  requestLogger: (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const logMessage = `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`;
      
      if (res.statusCode >= 500) {
        logger.error(logMessage);
      } else if (res.statusCode >= 400) {
        logger.warn(logMessage);
      } else {
        logger.info(logMessage);
      }
    });
    
    next();
  },
  
  // Log API request details
  logApiRequest: (req, res, next) => {
    const { method, url, body, query, params, ip } = req;
    const user = req.user ? { id: req.user.id, role: req.user.role } : null;
    
    logger.debug(`API Request: ${method} ${url}`, {
      ip,
      user,
      body: method !== 'GET' ? body : undefined,
      query,
      params
    });
    
    next();
  }
};

module.exports = logger;