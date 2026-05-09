const { Pool } = require("pg");
require("dotenv").config({ path: ".env.local" });

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

async function sync() {
  try {
    console.log("Syncing database schema with existing tables...");
    
    // Ensure 'role' exists and has correct constraint
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user';
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('Senior Field Manager', 'Field Agent', 'user', 'admin'));
    `);

    // Ensure password_hash is nullable (for Google users)
    await pool.query(`
      ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
    `);

    // Ensure 'attendance_logs' has needed columns and correct type constraint
    await pool.query(`
      ALTER TABLE attendance_logs ADD COLUMN IF NOT EXISTS site VARCHAR(255);
      ALTER TABLE attendance_logs ADD COLUMN IF NOT EXISTS address TEXT;
      ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS attendance_logs_type_check;
      ALTER TABLE attendance_logs ADD CONSTRAINT attendance_logs_type_check CHECK (type IN ('entry', 'exit', 'clock_in', 'clock_out'));
    `);

    // Ensure 'notifications' table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) DEFAULT 'info',
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log("Database schema synced successfully.");
  } catch (err) {
    console.error("Error syncing database:", err);
  } finally {
    await pool.end();
  }
}

sync();
