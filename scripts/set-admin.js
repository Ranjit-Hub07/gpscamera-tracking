const { Pool } = require("pg");
require("dotenv").config({ path: ".env.local" });

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

async function setAdmin(email) {
  try {
    console.log(`Setting ${email} as admin...`);
    const res = await pool.query(
      "UPDATE users SET role = 'admin' WHERE email = $1 RETURNING *",
      [email]
    );
    if (res.rows.length > 0) {
      console.log("Success! User is now an admin:", res.rows[0]);
    } else {
      console.log("User not found. Make sure they have logged in at least once.");
    }
  } catch (err) {
    console.error("Error setting admin:", err);
  } finally {
    await pool.end();
  }
}

const email = process.argv[2];
if (!email) {
  console.log("Usage: node scripts/set-admin.js <email>");
  process.exit(1);
}

setAdmin(email);
