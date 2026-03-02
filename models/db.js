const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.APP_HOST,
  user: process.env.APP_USER,
  password: process.env.APP_PASSWORD,
  database: process.env.APP_DATABASE
});

module.exports = pool.promise();
