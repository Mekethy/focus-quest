const Reflection = require('../models/Reflection');
const Quest = require('../models/Quest');

// Create a new reflection for a completed quest
exports.createReflection = async (req, res) => {
  try {
    const { quest_id, mood_before, mood_after, reflection_text, challenge_faced, would_repeat } = req.body;

    if (!quest_id) {
      return res.status(400).json({ message: 'Quest ID is required.' });
    }

    // Verify the quest belongs to the logged in user
    const quest = await Quest.findOne({
      where: { id: quest_id, user_id: req.user.id },
    });

    if (!quest) {
      return res.status(404).json({ message: 'Quest not found.' });
    }

    const reflection = await Reflection.create({
      quest_id,
      user_id: req.user.id,
      mood_before,
      mood_after,
      reflection_text,
      challenge_faced,
      would_repeat,
    });

    res.status(201).json({
      message: 'Reflection saved. Taking time to reflect is a powerful habit 🌟',
      reflection,
    });
  } catch (error) {
    console.error('Create reflection error:', error);
    res.status(500).json({ message: 'Server error saving reflection.' });
  }
};

// Gets all reflections for the logged in user
exports.getReflections = async (req, res) => {
  try {
    const reflections = await Reflection.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Quest, as: 'quest', attributes: ['id', 'title', 'difficulty', 'category'] }],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ reflections });
  } catch (error) {
    console.error('Get reflections error:', error);
    res.status(500).json({ message: 'Server error fetching reflections.' });
  }
};

// Gets all reflections for a specific quest
exports.getReflectionsByQuest = async (req, res) => {
  try {
    const reflections = await Reflection.findAll({
      where: { quest_id: req.params.questId, user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ reflections });
  } catch (error) {
    console.error('Get quest reflections error:', error);
    res.status(500).json({ message: 'Server error fetching reflections.' });
  }
};