const { Pool } = require("pg");
require("dotenv").config({ path: ".env.local" });

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

async function check() {
  try {
    const res = await pool.query("SELECT * FROM users");
    console.log("Current Users:", res.rows);
  } catch (err) {
    console.error("Error checking users:", err);
  } finally {
    await pool.end();
  }
}

check();
