const fs = require("fs");
const path = require("path");

// Log file setup
const logsDir = path.join(__dirname, "../logs");
const logFile = path.join(logsDir, "app.log");

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Ensure log file exists
if (!fs.existsSync(logFile)) {
  fs.writeFileSync(logFile, "");
}

/**
 * Logs error to console and file
 * Used by global error handler
 */
function logError(err, req) {
  const timestamp = new Date().toISOString();

  const method = req?.method || "N/A"; 
  const url = req?.originalUrl || "N/A"; 

  const logMessage = `[${timestamp}]
Method: ${method}
URL: ${url}
Message: ${err.message}
Stack: ${err.stack || "No stack trace"}
----------------------------------
`;

  // Console
  console.error(logMessage);

  // File
  fs.appendFile(logFile, logMessage, (error) => {
    if (error) {
      console.error("Failed to write to log file", error);
    }
  });
}

module.exports = { logError };