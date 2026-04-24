import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getQuestById, updateQuestStatus } from '../../services/api';
import { FaArrowLeft, FaCheck, FaPause, FaForward, FaPlay } from 'react-icons/fa';
import './Quests.css';

// Questactive screen that is shown when quest is active or paused
const QuestActive = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quest, setQuest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const intervalRef = useRef(null);

   // Fetch quest data
  useEffect(() => {
    const fetchQuest = async () => {
      try {
        const res = await getQuestById(id);
        const questData = res.data.quest;
        setQuest(questData);
        const duration = questData.duration_minutes || 25;
        const totalSeconds = duration * 60;
        setTimeLeft(totalSeconds);
        setTotalTime(totalSeconds);
      } catch (err) {
        console.error('Error fetching quest:', err);
        setError('Failed to load quest.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuest();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id]);

  // Timer behaviour depends on difficulty
  const startTimer = () => {
    setIsRunning(true);
    setIsPaused(false);

    if (quest.difficulty === 'easy') {
      // Easy mode means the timer will count up, so we track elapsed time instead of counting down
      intervalRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      // Medium and hard modes count down as normal
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // Pause is only available for easy and medium quests
  const pauseTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsPaused(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress bar calculation differs based on easy,medium and hard
  const getProgress = () => {
    if (quest?.difficulty === 'easy') {
      if (totalTime === 0) return 0;
      return Math.min((timeElapsed / totalTime) * 100, 100);
    }
    if (totalTime === 0) return 0;
    return ((totalTime - timeLeft) / totalTime) * 100;
  };

  // Display time differs based on easy,medium and hard
  const getDisplayTime = () => {
    if (quest?.difficulty === 'easy') {
      return formatTime(timeElapsed);
    }
    return formatTime(timeLeft);
  };

  // Label that explains the timer mode to the user
  const getTimerMode = () => {
    if (quest?.difficulty === 'easy') return 'Relaxed Mode —-> No pressure, just tracking your time';
    if (quest?.difficulty === 'hard') return 'Focused Mode —-> Stay committed, no pausing allowed!';
    return '⏰ Standard Countdown';
  };

  // Calculate time spent for the status update
  const getTimeSpent = () => {
    if (quest?.difficulty === 'easy') {
      return Math.floor(timeElapsed / 60);
    }
    return Math.floor((totalTime - timeLeft) / 60);
  };

  const handleComplete = async () => {
    try {
      await updateQuestStatus(id, {
        status: 'completed',
        time_spent_minutes: getTimeSpent(),
      });
      clearInterval(intervalRef.current);
      setIsRunning(false);
      navigate(`/quests/${id}/reflect`);
    } catch (err) {
      console.error('Error completing quest:', err);
    }
  };

  const handleSkip = async () => {
    try {
      await updateQuestStatus(id, {
        status: 'skipped',
        time_spent_minutes: getTimeSpent(),
      });
      clearInterval(intervalRef.current);
      setIsRunning(false);
      navigate(`/quests/${id}/reflect`);
    } catch (err) {
      console.error('Error skipping quest:', err);
    }
  };

  const handlePauseQuest = async () => {
    try {
      await updateQuestStatus(id, {
        status: 'paused',
        time_spent_minutes: getTimeSpent(),
      });
      clearInterval(intervalRef.current);
      setIsRunning(false);
      navigate('/quests');
    } catch (err) {
      console.error('Error pausing quest:', err);
    }
  };

  if (loading) {
    return (
      <div className="quest-active-page">
        <div className="empty-state"><p>Loading quest...</p></div>
      </div>
    );
  }

  if (error || !quest) {
    return (
      <div className="quest-active-page">
        <div className="empty-state">
          <h3>{error || 'Quest not found'}</h3>
          <Link to="/quests" className="back-btn" style={{ marginTop: '1rem', display: 'inline-flex' }}>
            <FaArrowLeft /> Back to Quests
          </Link>
        </div>
      </div>
    );
  }

  // Hard mode disables pausing so users must commit
  const canPause = quest.difficulty !== 'hard';

  return (
    <div className="quest-active-page">
      <div className="quest-active-header">
        <Link to="/quests" className="back-btn">
          <FaArrowLeft /> Back
        </Link>
        <div className="quest-badges">
          <span className={`badge badge-${quest.status}`}>{quest.status}</span>
          <span className={`badge badge-${quest.difficulty}`}>{quest.difficulty}</span>
        </div>
      </div>

      <div className="quest-active-card">
        <h2 className="quest-active-title">{quest.title}</h2>

        {}
        <div className="timer-mode-label">{getTimerMode()}</div>

        <div className="timer-container">
          <div className={`timer-circle ${isRunning ? 'running' : ''} ${isPaused ? 'paused' : ''}`}>
            <span className="timer-display">{getDisplayTime()}</span>
          </div>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${getProgress()}%` }}></div>
        </div>

        {quest.status === 'active' || quest.status === 'paused' ? (
          <>
            <div className="quest-actions">
              <button className="action-btn complete" onClick={handleComplete}>
                <FaCheck /> Complete
              </button>

              {}
              {isRunning ? (
                canPause ? (
                  <button className="action-btn pause" onClick={pauseTimer}>
                    <FaPause /> Pause Timer
                  </button>
                ) : (
                  <button className="action-btn pause" disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
                    <FaPause /> No Pausing!
                  </button>
                )
              ) : (
                <button className="action-btn pause" onClick={startTimer}>
                  <FaPlay /> {isPaused || timeLeft < totalTime || timeElapsed > 0 ? 'Resume' : 'Start'}
                </button>
              )}

              <button className="action-btn skip" onClick={() => setShowSkipConfirm(true)}>
                <FaForward /> Not Today
              </button>
            </div>

            {}
            {showSkipConfirm && (
              <div className="skip-confirm">
                <p className="skip-message">
                  That's completely okay. Knowing when to step back is a sign of
                  self-awareness, not failure. You can always come back to this
                  quest when you're ready. 🌿
                </p>
                <div className="skip-actions">
                  <button className="btn-secondary" onClick={() => setShowSkipConfirm(false)}>
                    Keep Going 💪
                  </button>
                  <button className="action-btn skip-final" onClick={handleSkip}>
                    <FaForward /> Skip & Reflect
                  </button>
                </div>
              </div>
            )}

            {}
            <div className="save-progress-section">
              <button className="save-progress-btn" onClick={handlePauseQuest}>
                <FaPause /> Save & Come Back Later
              </button>
            </div>
          </>
        ) : (
          <div className="quest-actions" style={{ gridTemplateColumns: '1fr' }}>
            <p style={{ color: '#a8a8b3', textAlign: 'center' }}>
              This quest has been {quest.status}.
            </p>
          </div>
        )}
      </div>

      <div className="quest-details-card">
        <h3>Details</h3>
        {quest.description && (
          <div className="detail-row">
            <span className="label">Description</span>
            <span className="value">{quest.description}</span>
          </div>
        )}
        <div className="detail-row">
          <span className="label">Difficulty</span>
          <span className="value">{quest.difficulty}</span>
        </div>
        <div className="detail-row">
          <span className="label">Category</span>
          <span className="value">{quest.category || 'None'}</span>
        </div>
        <div className="detail-row">
          <span className="label">XP Reward</span>
          <span className="value">{quest.xp_reward} XP</span>
        </div>
        <div className="detail-row">
          <span className="label">Duration</span>
          <span className="value">{quest.duration_minutes || 25} min</span>
        </div>
        <div className="detail-row">
          <span className="label">Timer Mode</span>
          <span className="value">
            {quest.difficulty === 'easy' && 'Relaxed (counts up)'}
            {quest.difficulty === 'medium' && 'Standard (countdown)'}
            {quest.difficulty === 'hard' && 'Focused (no pausing)'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuestActive;