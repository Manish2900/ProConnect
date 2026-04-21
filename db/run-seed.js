/**
 * Run database seeds.
 * Usage: node db/run-seed.js
 */
const fs = require('fs');
const path = require('path');
const { pool } = require('../config/database');

async function runSeeds() {
  const seedsDir = path.join(__dirname, 'seeds');
  // Run in specific order: categories first, then roadmaps
  const files = ['categories.sql', 'property_roadmap.sql'];

  console.log(`🌱 Running ${files.length} seed(s)...\n`);

  for (const file of files) {
    const filePath = path.join(seedsDir, file);
    if (!fs.existsSync(filePath)) {
      console.warn(`  ⚠️  ${file} — not found, skipping`);
      continue;
    }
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

  console.log('\n✅ All seeds complete.');
  await pool.end();
}

runSeeds();
