const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// User model — represents registered individuals in the system
const User = sequelize.define('User', {
  // UUID is used instead of auto-incrementing integers for security
  // It prevents users from guessing other user IDs
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 50], // Username must be between 3 and 50 characters
    },
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true, // Sequelize validates email format automatically
    },
  },
  // Password is stored as a bcrypt hash, never as plain text
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
}, {
  tableName: 'users',
  timestamps: true,     
  underscored: true,    
});

module.exports = User;