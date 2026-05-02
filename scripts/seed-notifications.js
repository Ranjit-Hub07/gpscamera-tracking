const { Pool } = require("pg");
require("dotenv").config({ path: ".env.local" });

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

async function seed() {
  try {
    // Get the first user
    const userRes = await pool.query("SELECT id FROM users LIMIT 1");
    if (userRes.rows.length === 0) {
      console.log("No users found to seed notifications for.");
      return;
    }
    const userId = userRes.rows[0].id;

    // Seed some notifications
    const notifications = [
      {
        type: 'alert',
        title: 'Clock-Out Missing',
        message: 'You forgot to clock out yesterday (May 1st). Please update your logs to maintain compliance.'
      },
      {
        type: 'success',
        title: 'Attendance Verified',
        message: 'Your clock-in for today at Sector Alpha has been successfully verified and approved.'
      },
      {
        type: 'info',
        title: 'Site Assignment',
        message: 'Starting tomorrow, you have been assigned to "Downtown Hub" for field operations.'
      }
    ];

    for (const n of notifications) {
      await pool.query(
        "INSERT INTO notifications (user_id, type, title, message) VALUES ($1, $2, $3, $4)",
        [userId, n.type, n.title, n.message]
      );
    }

    console.log("Sample notifications seeded successfully for user:", userId);
  } catch (err) {
    console.error("Error seeding notifications:", err);
  } finally {
    await pool.end();
  }
}

seed();
