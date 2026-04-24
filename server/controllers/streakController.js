const Streak = require('../models/Streak');

// Gets the streak so it can be displayed on the main screen
exports.getStreak = async (req, res) => {
  try {
    const streak = await Streak.findOne({
      where: { user_id: req.user.id },
    });

    if (!streak) {
      return res.status(404).json({ message: 'Streak data not found.' });
    }

    res.status(200).json({ streak });
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({ message: 'Server error fetching streak.' });
  }
};