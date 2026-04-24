import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getQuests } from '../../services/api';
import { FaPlusCircle, FaClock, FaStar, FaFolder } from 'react-icons/fa';
import './Quests.css';

// QuestList component to display all quests with filtering options
const QuestList = () => {
  const [quests, setQuests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch quests again whenever the filter changes
  useEffect(() => {
    fetchQuests();
  }, [filter]);

  const fetchQuests = async () => {
    try {
      // Send filter as a query parameter if one is selected
      const params = filter ? { status: filter } : {};
      const res = await getQuests(params);
      setQuests(res.data.quests);
    } catch (error) {
      console.error('Error fetching quests:', error);
    } finally {
      setLoading(false);
    }
  };

  // Available filter options for quest status
  const filters = [
    { label: 'All', value: '' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
    { label: 'Paused', value: 'paused' },
    { label: 'Skipped', value: 'skipped' },
  ];

  return (
    <div className="quest-list-page">
      {}
      <div className="quest-list-header">
        <h1>⚔️ Your Quests</h1>
        <Link to="/quests/create" className="new-quest-btn">
          <FaPlusCircle /> New Quest
        </Link>
      </div>

      {}
      <div className="quest-filters">
        {filters.map((f) => (
          <button
            key={f.value}
            className={`filter-btn ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {}
      <div className="quest-grid">
        {loading ? (
          <div className="empty-state"><p>Loading quests...</p></div>
        ) : quests.length === 0 ? (
          // Shown when no quests match the filter criteria
          <div className="empty-state">
            <h3>No quests found</h3>
            <p>Create your first quest to begin your adventure!</p>
          </div>
        ) : (
          quests.map((quest) => (
            // Each quest card is clickable
            <div
              key={quest.id}
              className="quest-card"
              onClick={() => navigate(`/quests/${quest.id}`)}
            >
              <div className="quest-card-header">
                <span className="quest-card-title">{quest.title}</span>
                {}
                <div className="quest-card-badges">
                  <span className={`badge badge-${quest.difficulty}`}>{quest.difficulty}</span>
                  <span className={`badge badge-${quest.status}`}>{quest.status}</span>
                </div>
              </div>
              {quest.description && (
                <p className="quest-card-desc">{quest.description}</p>
              )}
              {}
              <div className="quest-card-meta">
                {quest.category && (
                  <span><FaFolder /> {quest.category}</span>
                )}
                {quest.duration_minutes && (
                  <span><FaClock /> {quest.duration_minutes} min</span>
                )}
                <span><FaStar /> {quest.xp_reward} XP</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default QuestList;