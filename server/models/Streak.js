const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

// Streak model used to maintain motivation metrics for each user
const Streak = sequelize.define('Streak', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true, 
    references: {
      model: User,
      key: 'id',
    },
  },
  // Number of consecutive days with at least one completed quest
  current_streak: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  }, 
  longest_streak: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Cumulative XP earned across all completed quests
  total_xp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  total_quests_completed: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Used to calculate whether the streak continues or resets to 0
  last_activity_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
}, {
  tableName: 'streaks',
  timestamps: true,
  underscored: true,
});

// One-to-one relationship: each user has exactly one streak record
User.hasOne(Streak, { foreignKey: 'user_id', as: 'streak' });
Streak.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Streak;