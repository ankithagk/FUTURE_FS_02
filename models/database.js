const { Sequelize } = require('sequelize');

// Use in-memory SQLite database (can switch to file-based later)
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: ':memory:',
  logging: false
});

module.exports = sequelize;
