const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Quest = require('./Quest');
const User = require('./User');

// TaskHistory model used to log every action taken on a quest
const TaskHistory = sequelize.define('TaskHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  quest_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Quest,
      key: 'id',
    },
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  // The specific action that was taken on the quest
  action: {
    type: DataTypes.ENUM('completed', 'paused', 'skipped', 'failed', 'resumed'),
    allowNull: false,
  },
  // XP earned for this action
  xp_earned: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Tracks how long the user actually spent on the quest
  time_spent_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'task_history',
  timestamps: true,
  underscored: true,
});

// Relationships: One quest can have many history entries
Quest.hasMany(TaskHistory, { foreignKey: 'quest_id', as: 'history' });
TaskHistory.belongsTo(Quest, { foreignKey: 'quest_id', as: 'quest' });
// One user can have many history entries across all their quests
User.hasMany(TaskHistory, { foreignKey: 'user_id', as: 'taskHistory' });
TaskHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = TaskHistory;