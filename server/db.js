const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool to the database for efficient connection management
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test the connection when the application starts
pool.getConnection()
  .then(conn => {
    console.log('Successfully connected to the database.');
    conn.release(); // release the connection back to the pool
  })
  .catch(err => {
    console.error('Error connecting to the database:');
    console.error('Please ensure the database server is running and your .env credentials are correct.');
    console.error(err.stack);
    process.exit(1); // Exit the process if DB connection fails
  });

module.exports = pool;
