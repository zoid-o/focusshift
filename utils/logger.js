const fs = require("fs");
const path = require("path");

const logsDir = path.join(__dirname, "../logs");
const logFile = path.join(logsDir, "app.log");

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

if (!fs.existsSync(logFile)) {
  fs.writeFileSync(logFile, "");
}

function logError(err, req) {
  const timestamp = new Date().toISOString();

  const logMessage = `
[${timestamp}]
Method: ${req.method}
URL: ${req.originalUrl}
Message: ${err.message}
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