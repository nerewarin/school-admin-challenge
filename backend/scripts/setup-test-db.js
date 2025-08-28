#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TEST_DB_NAME = 'school_mgmt_test';
const TABLES_FILE = path.join(__dirname, '../../seed_db/tables.sql');
const SEED_FILE = path.join(__dirname, '../../seed_db/seed-db.sql');

async function setupTestDatabase() {
  console.log('🧪 Setting up test database...\n');

  try {
    // Check if test database already exists
    try {
      execSync(`psql -d ${TEST_DB_NAME} -c "SELECT 1;"`, { stdio: 'pipe' });
      console.log(`✅ Test database '${TEST_DB_NAME}' already exists`);
    } catch (error) {
      console.log(`📦 Creating test database '${TEST_DB_NAME}'...`);
      execSync(`createdb ${TEST_DB_NAME}`, { stdio: 'inherit' });
      console.log(`✅ Test database '${TEST_DB_NAME}' created successfully`);
    }

    // Check if seed file exists
    if (!fs.existsSync(SEED_FILE)) {
      console.log(`❌ Seed file not found: ${SEED_FILE}`);
      console.log('Please run the main seed script first');
      return;
    }

    // Create tables first
    console.log(`🏗️  Creating tables with: ${TABLES_FILE}`);
    execSync(`psql -d ${TEST_DB_NAME} -f ${TABLES_FILE}`, { stdio: 'inherit' });
    console.log('✅ Tables created successfully');

    // Seed the test database
    console.log(`🌱 Seeding test database with: ${SEED_FILE}`);
    execSync(`psql -d ${TEST_DB_NAME} -f ${SEED_FILE}`, { stdio: 'inherit' });
    console.log('✅ Test database seeded successfully');

    // Create .env.test file
    const envTestContent = `# Test Database Configuration
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/${TEST_DB_NAME}

# Test Credentials
TEST_ADMIN_USERNAME=admin@school-admin.com
TEST_ADMIN_PASSWORD=3OU4zn3q6Zh9

# Other test-specific settings
NODE_ENV=test
PORT=5008
`;

    const envTestPath = path.join(__dirname, '../.env.test');
    fs.writeFileSync(envTestPath, envTestContent);
    console.log(`✅ Created .env.test file: ${envTestPath}`);

    console.log('\n🎉 Test database setup complete!');
    console.log('\nTo use the test database:');
    console.log('1. Set NODE_ENV=test or use .env.test file');
    console.log('2. Run tests with: npm test');
    console.log('3. Or manually: DATABASE_URL=postgresql://postgres:postgres@localhost:5432/school_mgmt_test npm test');

  } catch (error) {
    console.error('❌ Error setting up test database:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupTestDatabase();
}

module.exports = { setupTestDatabase, TEST_DB_NAME };
