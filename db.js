// import pkg from 'pg';
// import dotenv from 'dotenv';

// dotenv.config();
// if (!process.env.DATABASE_URL) {
//   console.error('❌ DATABASE_URL not found in environment');
// } else {
//  // console.log('✅ DATABASE_URL loaded:', process.env.DATABASE_URL);
// }

// // Destructure Pool from pg
// const { Pool } = pkg;

// //console.log('Database URL:', process.env.DATABASE_URL); // This should log the entire URL correctly


// // Create a new Pool instance
// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   ssl: false, // disable SSL for pooler
// });



// // Try to connect to PostgreSQL and log any errors
// pool.connect()
//   .then(() => {
//     console.log('Database connected successfully');
//   })
//   .catch((err) => {
//     console.error('Database connection error:', err.message);
//   });

// // Export pool for use in other parts of the app
// export default pool;

import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pkg;

// If you're using Supabase Session Pooler, DO NOT use SSL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false,
});

pool.connect()
  .then(() => console.log("✅ Database connected successfully"))
  .catch((err) => console.error("❌ Database connection error:", err.message));

export default pool;
