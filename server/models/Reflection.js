const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Quest = require('./Quest');
const User = require('./User');

// Reflection model used to capture qualitative user feedback after quests
const Reflection = sequelize.define('Reflection', {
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
  // Mood before and after allows tracking of emotional impact over time
  mood_before: {
    type: DataTypes.ENUM('very_low', 'low', 'neutral', 'good', 'great'),
    allowNull: true,
  },
  mood_after: {
    type: DataTypes.ENUM('very_low', 'low', 'neutral', 'good', 'great'),
    allowNull: true,
  },
  reflection_text: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Specific challenges the user encountered
  challenge_faced: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Whether the user would repeat this quest or not 
  would_repeat: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
  },
}, {
  tableName: 'reflections',
  timestamps: true,
  underscored: true,
});

// Relationships: One quest can have many reflections (e.g. if retried)
Quest.hasMany(Reflection, { foreignKey: 'quest_id', as: 'reflections' });
Reflection.belongsTo(Quest, { foreignKey: 'quest_id', as: 'quest' });
// One user can have many reflections across all quests
User.hasMany(Reflection, { foreignKey: 'user_id', as: 'reflections' });
Reflection.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Reflection;