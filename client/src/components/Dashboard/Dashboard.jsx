import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getQuests, getTaskHistory, getStreak } from '../../services/api';
import { FaPlusCircle, FaClock, FaStar } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import StreakDisplay from '../Streaks/StreakDisplay';
import './Dashboard.css';

// Dashboard is the main screen
const Dashboard = () => {
  const [quests, setQuests] = useState([]);
  const [history, setHistory] = useState([]);
  const [streak, setStreak] = useState(null);
  const navigate = useNavigate();

  // Fetch all dashboard data in parallel for faster loading
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [questRes, historyRes, streakRes] = await Promise.all([
          getQuests(),
          getTaskHistory(),
          getStreak(),
        ]);
        setQuests(questRes.data.quests);
        setHistory(historyRes.data.history);
        setStreak(streakRes.data.streak);
      } catch (error) {
        console.error('Dashboard error:', error);
      }
    };
    fetchData();
  }, []);

  // Wellbeing message logic to provide supportive feedback based on streak and activity (messages written by AI)
  const getWellbeingMessage = () => {
    if (!streak) return null;

    const { current_streak, total_quests_completed, longest_streak } = streak;

    // Brand new user 
    if (total_quests_completed === 0) {
      return {
        emoji: '🌱',
        title: 'Welcome, adventurer!',
        message: "Every great journey starts with a single step. There's no pressure here — go at your own pace.",
        type: 'welcome',
      };
    }

    // Streak just broke 
    if (current_streak === 0 && longest_streak > 0) {
      return {
        emoji: '💙',
        title: "It's okay to take a break",
        message: "Streaks don't define your worth. What matters is that you're here now. You can always start again when you're ready.",
        type: 'comfort',
      };
    }

    if (current_streak >= 1 && current_streak <= 2) {
      return {
        emoji: '🌟',
        title: 'You showed up today!',
        message: "That takes real strength. Even small steps forward are progress. Be proud of yourself.",
        type: 'encourage',
      };
    }

    if (current_streak >= 3 && current_streak <= 6) {
      return {
        emoji: '🔥',
        title: "You're building momentum!",
        message: `${current_streak} days strong! Consistency is a superpower. Remember to rest when you need to — it's part of the journey.`,
        type: 'motivate',
      };
    }

    if (current_streak >= 7) {
      return {
        emoji: '🏆',
        title: 'Incredible dedication!',
        message: `${current_streak} day streak! You're proving to yourself what you're capable of. But remember — your value isn't tied to a number. Take a break whenever you need one.`,
        type: 'celebrate',
      };
    }

    return {
      emoji: '👋',
      title: 'Welcome back!',
      message: "It's good to see you. Take things one quest at a time.",
      type: 'default',
    };
  };

  // Generate chart data based on task history
  const getChartData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });

      const count = history.filter(
        (h) => h.action === 'completed' && h.created_at?.startsWith(dateStr)
      ).length;

      days.push({ day: dayLabel, completed: count });
    }
    return days;
  };

  // Generate category breakdown for quests
  const getCategoryData = () => {
    const categories = {};
    quests.forEach((q) => {
      const cat = q.category || 'Uncategorised';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    return Object.entries(categories).map(([name, count]) => ({ name, count }));
  };

  // Filter for active quests
  const activeQuests = quests.filter((q) => q.status === 'active');
  const wellbeing = getWellbeingMessage();

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>📊 Your Progress</h1>
        <Link to="/quests/create" className="new-quest-btn">
          <FaPlusCircle /> New Quest
        </Link>
      </div>

      {wellbeing && (
        <div className={`wellbeing-banner wellbeing-${wellbeing.type}`}>
          <span className="wellbeing-emoji">{wellbeing.emoji}</span>
          <div className="wellbeing-text">
            <h3>{wellbeing.title}</h3>
            <p>{wellbeing.message}</p>
          </div>
        </div>
      )}

      <StreakDisplay />

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>📈 Quest Activity (Last 7 Days)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
                <XAxis dataKey="day" stroke="#a8a8b3" fontSize={12} />
                <YAxis stroke="#a8a8b3" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '1px solid #2a2a4a',
                    borderRadius: '8px',
                    color: '#ffffff',
                  }}
                />
                <Bar dataKey="completed" fill="#e94560" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-card">
          <h3>📂 Categories</h3>
          {getCategoryData().length === 0 ? (
            <p style={{ color: '#4a4a6a', fontSize: '0.85rem' }}>No quests yet.</p>
          ) : (
            <ul className="category-list">
              {getCategoryData().map((cat) => (
                <li key={cat.name} className="category-item">
                  <span>{cat.name}</span>
                  <span className="category-count">{cat.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="dashboard-active-quests">
        <div className="dashboard-card">
          <h3>⚔️ Active Quests</h3>
          {activeQuests.length === 0 ? (
            <p style={{ color: '#4a4a6a', fontSize: '0.85rem' }}>
              No active quests. Create one to get started!
            </p>
          ) : (
            activeQuests.map((quest) => (
              <div
                key={quest.id}
                className="active-quest-row"
                onClick={() => navigate(`/quests/${quest.id}`)}
              >
                <div className="active-quest-info">
                  <span className={`badge badge-${quest.difficulty}`}>{quest.difficulty}</span>
                  <span className="quest-title">{quest.title}</span>
                </div>
                <div className="active-quest-meta">
                  {quest.duration_minutes && (
                    <span className="badge badge-active">
                      <FaClock style={{ marginRight: '4px' }} />
                      {quest.duration_minutes}m
                    </span>
                  )}
                  <span className="badge badge-medium">
                    <FaStar style={{ marginRight: '4px' }} />
                    {quest.xp_reward} XP
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;