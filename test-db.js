const { initDatabase, getDatabase } = require('./db/sqlite');

async function test() {
  try {
    console.log('Testing SQLite initialization...');
    await initDatabase();
    console.log('Database initialized successfully');
    const db = getDatabase();
    console.log('Database object:', db ? 'exists' : 'null');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

test();
