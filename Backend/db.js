const mysql = require('mysql2');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campus_crud',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Convert pool to use promises
const promisePool = pool.promise();

// Test database connection
const testConnection = async () => {
    try {
        const [rows] = await promisePool.execute('SELECT 1 as test');
        console.log(' Connected to MySQL database successfully!');
        return true;
    } catch (error) {
        console.error(' Database connection failed:', error.message);
        console.log(' Please check:');
        console.log('   - MySQL server is running');
        console.log('   - Database credentials in .env file');
        console.log('   - Database exists (run schema.sql)');
        return false;
    }
};

module.exports = {
    pool: promisePool,
    testConnection
};