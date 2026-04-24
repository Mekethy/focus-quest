const TaskHistory = require('../models/TaskHistory');
const Quest = require('../models/Quest');

// Gets all the task history for the user
exports.getTaskHistory = async (req, res) => {
  try {
    const history = await TaskHistory.findAll({
      where: { user_id: req.user.id },
      // Include quest details so each history entry can show quest info
      include: [{ model: Quest, as: 'quest', attributes: ['id', 'title', 'difficulty', 'category'] }],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get task history error:', error);
    res.status(500).json({ message: 'Server error fetching task history.' });
  }
};

// Gets the task history for a specific quest
exports.getTaskHistoryByQuest = async (req, res) => {
  try {
    const history = await TaskHistory.findAll({
      where: { quest_id: req.params.questId, user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get quest history error:', error);
    res.status(500).json({ message: 'Server error fetching quest history.' });
  }
};