const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create a new Sequelize instance to connect to PostgreSQL using the connection details from .env file
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
    // Connection pool settings to manage multiple database connections efficiently
    pool: {
      max: 5,        
      min: 0,        
      acquire: 30000, 
      idle: 10000,  
    },
  }
);

// Test the database connection
// If it fails, the server will exit to prevent running without a database
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };