import { Pool } from "pg";

let pool;

if (!global.pgPool) {
  const sslConfig = process.env.DB_SSL === "true" 
    ? { rejectUnauthorized: false } 
    : false;

  console.log(`[DB] Initializing pool. SSL: ${!!sslConfig}, NODE_ENV: ${process.env.NODE_ENV}`);

  global.pgPool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: sslConfig,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
  });

  global.pgPool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
  });
}

pool = global.pgPool;

export const query = (text, params) => pool.query(text, params);

export default pool;
