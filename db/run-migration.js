/**
 * Run database migrations.
 * Usage: node db/run-migration.js
 */
const fs = require('fs');
const path = require('path');
const { pool } = require('../config/database');

async function runMigrations() {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  console.log(`📦 Running ${files.length} migration(s)...\n`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');
    console.log(`  ▶ ${file}`);
    try {
      await pool.query(sql);
      console.log(`  ✅ ${file} — done`);
    } catch (err) {
      console.error(`  ❌ ${file} — failed:`, err.message);
      process.exit(1);
    }
  }

  console.log('\n✅ All migrations complete.');
  await pool.end();
}

runMigrations();
