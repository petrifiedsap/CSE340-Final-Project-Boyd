import db from './db.js';
import fs from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Sets up the database by running the seed.sql file if needed.
 * Checks if faculty table has data - if not, runs a full re-seed.
 */

const runSqlFile = async (fileName) => {
    const sql = fs.readFileSync(join(__dirname, 'sql', fileName), 'utf8');
    await db.query(sql);
};

const setupDatabase = async () => {
    
    console.log('Seeding database...');
    await runSqlFile('users.sql'); //roles and users
    await runSqlFile('products.sql'); // products
    await runSqlFile('orders.sql'); // orders?  
    await runSqlFile('contact.sql'); // contact form responses
    
    console.log('Database seeded successfully');
    
    return true;
};

/**
 * Tests the database connection by executing a simple query.
 */
const testConnection = async () => {
    const result = await db.query('SELECT NOW() as current_time');
    console.log('Database connection successful:', result.rows[0].current_time);
    return true;
};

export { setupDatabase, testConnection };