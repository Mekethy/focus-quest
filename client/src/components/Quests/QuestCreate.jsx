import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createQuest, getRecommendedDifficulty } from '../../services/api';
import { FaArrowLeft, FaScroll, FaBrain } from 'react-icons/fa';
import './Quests.css';

// QuestCreate form to allow users to create quests
const QuestCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium',
    category: '',
    duration_minutes: '',
    due_date: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [showStats, setShowStats] = useState(false);          

  const categories = ['Study', 'Fitness', 'Work', 'Creative', 'Health', 'Personal'];

  // Fetches the adaptive difficulty recommendation when the page loads
  useEffect(() => {
    fetchRecommendation();
  }, []);

  const fetchRecommendation = async () => {
    try {
      const res = await getRecommendedDifficulty();
      setRecommendation(res.data);
    } catch (err) {
      console.error('Error fetching recommendation:', err);
    }
  };

  // Generic handler for all form field changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Apply the adaptive system's recommended difficulty to the form when button is pressed
  const applyRecommendation = () => {
    if (recommendation) {
      setFormData({ ...formData, difficulty: recommendation.recommended_difficulty });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Quest title is required.');
      return;
    }

    setLoading(true);

    try {
      // Convert string values to appropriate types before sending to backend
      const payload = {
        ...formData,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        due_date: formData.due_date || null,
      };
      await createQuest(payload);
      navigate('/quests');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create quest.');
    } finally {
      setLoading(false);
    }
  };

  // Emojis for difficulty levels
  const getDifficultyEmoji = (diff) => {
    const emojis = { easy: '🟢', medium: '🟡', hard: '🔴', adaptive: '🟣' };
    return emojis[diff] || '🟡';
  };

  return (
    <div className="quest-create-page">
      <div className="quest-create-header">
        <h1><FaScroll /> <span>Create Quest</span></h1>
        <Link to="/quests" className="back-btn">
          <FaArrowLeft /> Back
        </Link>
      </div>
      {recommendation && (
        <div className="adaptive-card">
          <div className="adaptive-header">
            <FaBrain className="adaptive-icon" />
            <h3>Adaptive Difficulty Suggestion</h3>
          </div>
          <p className="adaptive-reason">{recommendation.reason}</p>
          <div className="adaptive-recommendation">
            <span className="adaptive-badge">
              {getDifficultyEmoji(recommendation.recommended_difficulty)} Recommended: <strong>{recommendation.recommended_difficulty.toUpperCase()}</strong>
            </span>
            <button className="adaptive-apply-btn" onClick={applyRecommendation}>
              Apply Suggestion
            </button>
          </div>

          <button className="adaptive-stats-toggle" onClick={() => setShowStats(!showStats)}>
            {showStats ? 'Hide Details' : 'See why'}
          </button>
          {showStats && recommendation.stats && (
            <div className="adaptive-stats">
              <div className="stat-row">
                <span>Quests (last 14 days)</span>
                <span>{recommendation.stats.total_recent}</span>
              </div>
              <div className="stat-row">
                <span>Completed</span>
                <span className="stat-good">{recommendation.stats.completed}</span>
              </div>
              <div className="stat-row">
                <span>Skipped</span>
                <span className="stat-warn">{recommendation.stats.skipped}</span>
              </div>
              <div className="stat-row">
                <span>Completion Rate</span>
                <span>{recommendation.stats.completion_rate}%</span>
              </div>
              <div className="stat-row">
                <span>Current Streak</span>
                <span>🔥 {recommendation.stats.current_streak} days</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="quest-create-card">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Quest Title</label>
            <input
              type="text"
              name="title"
              placeholder="What do you want to accomplish?"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your quest in detail..."
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                Difficulty
                {recommendation && formData.difficulty === recommendation.recommended_difficulty && (
                  <span className="recommended-tag"> ✓ Recommended</span>
                )}
              </label>
              <select name="difficulty" value={formData.difficulty} onChange={handleChange}>
                <option value="easy">🟢 Easy (10 XP)</option>
                <option value="medium">🟡 Medium (20 XP)</option>
                <option value="hard">🔴 Hard (40 XP)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                name="duration_minutes"
                placeholder="e.g. 45"
                value={formData.duration_minutes}
                onChange={handleChange}
                min="1"
              />
            </div>
          </div>

          <div className="form-row" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group">
              <label>Due Date (optional)</label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
              />
            </div>
          </div>


          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/quests')}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Quest 🗡️'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestCreate;