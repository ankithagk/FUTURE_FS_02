const Database = require('sqlite');
const path = require('path');

let db = null;

async function initializeDatabase() {
  if (!db) {
    db = await Database.open({
      filename: path.join(__dirname, '../crm-leads.db'),
config: { verbose: console.log }
    });
    await db.exec('PRAGMA foreign_keys = ON');
  }
  return db;
}

async function getDatabase() {
  if (!db) {
    await initializeDatabase();
  }
  return db;
}

module.exports = {
  initializeDatabase,
  getDatabase
};
