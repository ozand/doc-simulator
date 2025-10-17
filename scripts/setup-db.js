require('dotenv').config();
const { sql } = require('@vercel/postgres');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  try {
    console.log('Setting up database...');
    
    // Read and execute SQL file
    const sqlFile = path.join(__dirname, '../init-db.sql');
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');
    
    // Execute SQL commands
    await sql.query(sqlContent);
    
    console.log('Database setup completed successfully!');
    
    // Verify data was inserted
    const rolesResult = await sql`SELECT * FROM roles WHERE name = 'Доктор'`;
    const scenariosResult = await sql`SELECT * FROM scenarios WHERE title = 'Консультация по поводу головной боли'`;
    
    console.log('Roles created:', rolesResult.rows.length);
    console.log('Scenarios created:', scenariosResult.rows.length);
    
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };