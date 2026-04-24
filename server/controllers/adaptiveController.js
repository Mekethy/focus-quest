const Quest = require('../models/Quest');
const TaskHistory = require('../models/TaskHistory');
const Streak = require('../models/Streak');
const { Op } = require('sequelize');

// Gets recommended difficulty based on recent performance and streaks
exports.getRecommendedDifficulty = async (req, res) => {
  try {
    const userId = req.user.id;

    // Only analyse recent data so recommendations reflect current ability
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const recentQuests = await Quest.findAll({
      where: {
        user_id: userId,
        created_at: { [Op.gte]: twoWeeksAgo },
      },
    });

    const recentHistory = await TaskHistory.findAll({
      where: {
        user_id: userId,
        created_at: { [Op.gte]: twoWeeksAgo },
      },
    });

    const streak = await Streak.findOne({ where: { user_id: userId } });

    // New users with no data get a gentle starting recommendation
    if (recentQuests.length === 0) {
      return res.status(200).json({
        recommended_difficulty: 'easy',
        confidence: 'low',
        reason: "You're just getting started — let's begin with something manageable. You can always increase the challenge later!",
        stats: {
          total_recent: 0,
          completed: 0,
          skipped: 0,
          completion_rate: 0,
          avg_difficulty_score: 0,
        },
      });
    }

    // Calculate performance metrics from recent quest data
    const completed = recentQuests.filter(q => q.status === 'completed').length;
    const skipped = recentQuests.filter(q => q.status === 'skipped').length;
    const paused = recentQuests.filter(q => q.status === 'paused').length;
    const active = recentQuests.filter(q => q.status === 'active').length;
    const totalFinished = completed + skipped;
    const completionRate = totalFinished > 0 ? (completed / totalFinished) * 100 : 0;

    // Calculate average difficulty of completed quests
    const difficultyScore = { easy: 1, medium: 2, hard: 3, adaptive: 2 };
    const completedQuests = recentQuests.filter(q => q.status === 'completed');
    const avgDifficultyScore = completedQuests.length > 0
      ? completedQuests.reduce((sum, q) => sum + (difficultyScore[q.difficulty] || 2), 0) / completedQuests.length
      : 0;

    // Calculate time efficiency, time spent vs expected time
    const timeEfficiency = recentHistory
      .filter(h => h.action === 'completed' && h.time_spent_minutes)
      .map(h => {
        const quest = recentQuests.find(q => q.id === h.quest_id);
        if (quest && quest.duration_minutes) {
          return h.time_spent_minutes / quest.duration_minutes;
        }
        return 1;
      });

    const avgTimeEfficiency = timeEfficiency.length > 0
      ? timeEfficiency.reduce((a, b) => a + b, 0) / timeEfficiency.length
      : 1;

    const streakFactor = streak ? streak.current_streak : 0;

    // Determines recommendation based on completion rate, difficulty, time efficienct and streaks
    let recommended = 'medium';
    let reason = '';
    let confidence = 'medium';

    // Low completion rate suggests the difficulty is too high
    if (completionRate < 40 && totalFinished >= 3) {
      recommended = 'easy';
      confidence = 'high';
      reason = "You've had a tough stretch recently, and that's completely okay. Let's take the pressure off with something lighter. Small wins build big momentum.";
    }
    // Skipping more than completing suggests disengagement or overwhelm
    else if (skipped > completed && totalFinished >= 3) {
      recommended = 'easy';
      confidence = 'high';
      reason = "You've been stepping back from a few quests lately. There's no shame in that — it might just mean the challenge level needs adjusting. Let's try something gentler.";
    }
    // High completion rate + finishing early suggests the user is ready for more
    else if (completionRate >= 85 && totalFinished >= 3 && avgTimeEfficiency < 0.7) {
      recommended = 'hard';
      confidence = 'high';
      reason = "You've been smashing your quests and finishing ahead of time! You're ready for a bigger challenge. Let's push your limits — you've earned it!";
    }
    // Good completion rate — suggest based on current difficulty level
    else if (completionRate >= 70 && totalFinished >= 3) {
      if (avgDifficultyScore < 1.5) {
        // Mostly doing easy quests successfully — encourage stepping up
        recommended = 'medium';
        confidence = 'medium';
        reason = "You've been doing great with your current quests! You might be ready to step up the challenge a little. What do you think?";
      } else if (avgDifficultyScore < 2.5) {
        recommended = 'medium';
        confidence = 'medium';
        reason = "You're in a great rhythm right now. Keeping things at this level is a solid choice, or you could try pushing a little harder when you feel ready.";
      } else {
        // Already completing hard quests consistently
        recommended = 'hard';
        confidence = 'high';
        reason = "You're consistently completing hard quests — that's incredible! Keep challenging yourself, but remember to rest when needed.";
      }
    }
    // Moderate performance 
    else if (completionRate >= 50) {
      recommended = 'medium';
      confidence = 'medium';
      reason = "You're making steady progress. Medium difficulty is a good balance right now — challenging enough to grow, but not so hard it becomes stressful.";
    }
    // Too few quests to make a confident recommendation
    else if (totalFinished < 3) {
      recommended = 'easy';
      confidence = 'low';
      reason = "You're still early in your journey — that's exciting! Start at a comfortable pace and build up from there. There's no rush.";
    }

    // Add streak-specific encouragement for users on long streaks
    if (streakFactor >= 7 && recommended !== 'easy') {
      reason += ` Also, amazing ${streakFactor}-day streak! Just make sure you're not burning out — it's okay to take lighter days too.`;
    }

    res.status(200).json({
      recommended_difficulty: recommended,
      confidence,
      reason,
      stats: {
        total_recent: recentQuests.length,
        completed,
        skipped,
        paused,
        active,
        completion_rate: Math.round(completionRate),
        avg_difficulty_score: Math.round(avgDifficultyScore * 10) / 10,
        avg_time_efficiency: Math.round(avgTimeEfficiency * 100),
        current_streak: streakFactor,
      },
    });
  } catch (error) {
    console.error('Adaptive difficulty error:', error);
    res.status(500).json({ message: 'Server error calculating adaptive difficulty.' });
  }
};

// Performance within specific categories such as studying or exercies
exports.getCategoryPerformance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category } = req.params;

    const quests = await Quest.findAll({
      where: {
        user_id: userId,
        category,
      },
    });

    if (quests.length === 0) {
      return res.status(200).json({
        category,
        message: "No quests in this category yet. Try starting with an easy quest to build confidence!",
        recommended_difficulty: 'easy',
        stats: { total: 0, completed: 0, skipped: 0, completion_rate: 0 },
      });
    }

    const completed = quests.filter(q => q.status === 'completed').length;
    const skipped = quests.filter(q => q.status === 'skipped').length;
    const totalFinished = completed + skipped;
    const completionRate = totalFinished > 0 ? Math.round((completed / totalFinished) * 100) : 0;

    // Simple category-level recommendation based on completion rate
    let recommended = 'medium';
    if (completionRate < 40) recommended = 'easy';
    else if (completionRate >= 80) recommended = 'hard';

    res.status(200).json({
      category,
      recommended_difficulty: recommended,
      stats: {
        total: quests.length,
        completed,
        skipped,
        completion_rate: completionRate,
      },
    });
  } catch (error) {
    console.error('Category performance error:', error);
    res.status(500).json({ message: 'Server error fetching category performance.' });
  }
};