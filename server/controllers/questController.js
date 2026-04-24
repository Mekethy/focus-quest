const Quest = require('../models/Quest');
const TaskHistory = require('../models/TaskHistory');
const Streak = require('../models/Streak');

// Updates the user's streak after completing a quest
const updateStreak = async (userId, xpEarned) => {
  try {
    const streak = await Streak.findOne({ where: { user_id: userId } });
    if (!streak) return;

    const today = new Date().toISOString().split('T')[0];
    const lastActivity = streak.last_activity_date;

    let newCurrentStreak = streak.current_streak;

    if (!lastActivity) {
      // First ever quest completion
      newCurrentStreak = 1;
    } else {
      const lastDate = new Date(lastActivity);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Consecutive days mean the streak continues
        newCurrentStreak += 1;
      } else if (diffDays > 1) {
        // Missed a day means reset the streak
        newCurrentStreak = 1;
      }
    }

    // Update longest streak if current streak exceeds it
    const newLongestStreak = Math.max(streak.longest_streak, newCurrentStreak);

    await streak.update({
      current_streak: newCurrentStreak,
      longest_streak: newLongestStreak,
      total_xp: streak.total_xp + xpEarned,
      total_quests_completed: streak.total_quests_completed + 1,
      last_activity_date: today,
    });
  } catch (error) {
    console.error('Streak update error:', error);
  }
};

// Creating the quest
exports.createQuest = async (req, res) => {
  try {
    const { title, description, difficulty, category, duration_minutes, due_date } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Quest title is required.' });
    }

    // XP reward scales with difficulty
    const xpMap = { easy: 10, medium: 20, hard: 40, adaptive: 20 };
    const xp_reward = xpMap[difficulty] || 20;

    const quest = await Quest.create({
      user_id: req.user.id,
      title,
      description,
      difficulty: difficulty || 'medium',
      category,
      xp_reward,
      duration_minutes,
      due_date,
    });

    res.status(201).json({
      message: 'Quest created! Your adventure begins 🗡️',
      quest,
    });
  } catch (error) {
    console.error('Create quest error:', error);
    res.status(500).json({ message: 'Server error creating quest.' });
  }
};

// GET ALL QUESTS — returns all quests for the logged-in user
exports.getQuests = async (req, res) => {
  try {
    const { status, category } = req.query;
    const where = { user_id: req.user.id };

    // Apply optional filters if provided in the URL query string
    if (status) where.status = status;
    if (category) where.category = category;

    const quests = await Quest.findAll({
      where,
      order: [['created_at', 'DESC']], // Newest quests first
    });

    res.status(200).json({ quests });
  } catch (error) {
    console.error('Get quests error:', error);
    res.status(500).json({ message: 'Server error fetching quests.' });
  }
};

// Gets a single quest by ID
exports.getQuestById = async (req, res) => {
  try {
    const quest = await Quest.findOne({
      where: { id: req.params.id, user_id: req.user.id },
      include: [{ model: TaskHistory, as: 'history' }],
    });

    if (!quest) {
      return res.status(404).json({ message: 'Quest not found.' });
    }

    res.status(200).json({ quest });
  } catch (error) {
    console.error('Get quest error:', error);
    res.status(500).json({ message: 'Server error fetching quest.' });
  }
};

// Updates the quest status and logs the action to task history
exports.updateQuestStatus = async (req, res) => {
  try {
    const { status, time_spent_minutes, notes } = req.body;
    const validStatuses = ['completed', 'paused', 'skipped', 'failed', 'active'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const quest = await Quest.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!quest) {
      return res.status(404).json({ message: 'Quest not found.' });
    }

    quest.status = status;
    if (status === 'completed') {
      quest.completed_at = new Date();
    }
    await quest.save();

    // Log this action to task history for performance tracking
    // "active" status means the quest was resumed, so we log it as "resumed"
    const historyAction = status === 'active' ? 'resumed' : status;
    await TaskHistory.create({
      quest_id: quest.id,
      user_id: req.user.id,
      action: historyAction,
      xp_earned: status === 'completed' ? quest.xp_reward : 0,
      time_spent_minutes: time_spent_minutes || null,
      notes: notes || null,
    });

    if (status === 'completed') {
      await updateStreak(req.user.id, quest.xp_reward);
    }

    // Supportive messages for each status
    const messages = {
      completed: 'Quest complete! Amazing work, adventurer! ',
      paused: "Quest paused. It's okay to take a break — you can resume anytime ",
      skipped: 'Quest skipped. No worries — knowing when to step back is a strength ',
      failed: "Quest not completed this time. That's okay — every attempt builds experience ",
      active: 'Quest resumed! Let\'s keep going ',
    };

    res.status(200).json({
      message: messages[status],
      quest,
      // Tells the frontend whether to show the reflection prompt
      needsReflection: status === 'completed' || status === 'skipped',
    });
  } catch (error) {
    console.error('Update quest error:', error);
    res.status(500).json({ message: 'Server error updating quest.' });
  }
};

// Deletes a quest and its related task history
exports.deleteQuest = async (req, res) => {
  try {
    const quest = await Quest.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!quest) {
      return res.status(404).json({ message: 'Quest not found.' });
    }

    // Delete related task history first to avoid foreign key constraint errors
    await TaskHistory.destroy({ where: { quest_id: quest.id } });
    await quest.destroy();

    res.status(200).json({ message: 'Quest deleted.' });
  } catch (error) {
    console.error('Delete quest error:', error);
    res.status(500).json({ message: 'Server error deleting quest.' });
  }
};