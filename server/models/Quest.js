const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

// Quest model used to represent tasks that users convert into gamified quests
const Quest = sequelize.define('Quest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  // Foreign key linking this quest to the user who created it
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      len: [1, 255],
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true, // Description is optional
  },
  // Difficulty affects XP rewards and is used by the adaptive difficulty system
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard', 'adaptive'),
    defaultValue: 'medium',
  },
  // Category allows users to organise quests
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  // Status tracks the quest lifecycle(used to filter quests)
  status: {
    type: DataTypes.ENUM('active', 'completed', 'paused', 'skipped', 'failed'),
    defaultValue: 'active',
  },
  // XP reward is calculated based on difficulty when the quest is created
  xp_reward: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
  },
  // Duration in minutes — used by the countdown timer on the frontend
  duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  due_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  // Timestamp for when the quest was completed — null until finished
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'quests',
  timestamps: true,
  underscored: true,
});

// Relationships: One user can have many quests
User.hasMany(Quest, { foreignKey: 'user_id', as: 'quests' });
Quest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Quest;