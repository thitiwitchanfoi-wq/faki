const { neonConfig, Pool } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

let isInitialized = false;
let initPromise = null;

async function initDatabase() {
  if (isInitialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const client = await pool.connect();
    
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS sales (
          id SERIAL PRIMARY KEY,
          sale_date DATE NOT NULL,
          item VARCHAR(255) NOT NULL,
          amount NUMERIC(10, 2) NOT NULL,
          profit NUMERIC(10, 2) NOT NULL DEFAULT 0,
          category_id INTEGER REFERENCES categories(id),
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);

      const categoryResult = await client.query('SELECT COUNT(*) as count FROM categories');
      if (parseInt(categoryResult.rows[0].count) === 0) {
        const defaultCategories = ['ทั่วไป', 'อาหาร', 'เครื่องดื่ม', 'เสื้อผ้า', 'อิเล็กทรอนิกส์', 'อื่นๆ'];
        
        for (const name of defaultCategories) {
          await client.query(
            'INSERT INTO categories (name, created_at) VALUES ($1, $2)',
            [name, new Date().toISOString()]
          );
        }
      }

      isInitialized = true;
      console.log('Database initialized successfully');
    } catch (err) {
      console.error('Database initialization error:', err);
      initPromise = null;
      throw err;
    } finally {
      client.release();
    }
  })();

  return initPromise;
}

module.exports = { pool, initDatabase };
