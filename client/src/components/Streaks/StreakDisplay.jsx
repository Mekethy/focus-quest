import React, { useState, useEffect } from 'react';
import { getStreak } from '../../services/api';
import './Streaks.css';

// Streak display shows current streak, longest streak and total xp
const StreakDisplay = () => {
  const [streak, setStreak] = useState(null);

  useEffect(() => {
    const fetchStreak = async () => {
      try {
        const res = await getStreak();
        setStreak(res.data.streak);
      } catch (error) {
        console.error('Error fetching streak:', error);
      }
    };
    fetchStreak();
  }, []);

  // Don't render anything until streak data is loaded
  if (!streak) return null;

  return (
    <div className="streak-cards">
      <div className="streak-card">
        <div className="streak-icon">🔥</div>
        <div className="streak-value">{streak.current_streak}</div>
        <div className="streak-label">Current Streak</div>
      </div>
      <div className="streak-card">
        <div className="streak-icon">🏆</div>
        <div className="streak-value">{streak.longest_streak}</div>
        <div className="streak-label">Longest Streak</div>
      </div>
      <div className="streak-card">
        <div className="streak-icon">⚡</div>
        <div className="streak-value">{streak.total_xp}</div>
        <div className="streak-label">Total XP</div>
      </div>
    </div>
  );
};

export default StreakDisplay;