import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuestById, createReflection } from '../../services/api';
import './Reflections.css';

// Reflection prompt which is shown after completing or skipping a quest
const ReflectionPrompt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quest, setQuest] = useState(null);
  const [formData, setFormData] = useState({
    mood_before: '',
    mood_after: '',
    reflection_text: '',
    challenge_faced: '',
    would_repeat: null,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  // Fetch the quest data to display its title and determine if it was skipped
  useEffect(() => {
    const fetchQuest = async () => {
      try {
        const res = await getQuestById(id);
        setQuest(res.data.quest);
      } catch (error) {
        console.error('Error:', error);
      }
    };
    fetchQuest();
  }, [id]);

  // Mood options for before and after quest
  const moods = [
    { value: 'very_low', label: '😞', text: 'Very Low' },
    { value: 'low', label: '😕', text: 'Low' },
    { value: 'neutral', label: '😐', text: 'Neutral' },
    { value: 'good', label: '😊', text: 'Good' },
    { value: 'great', label: '🤩', text: 'Great' },
  ];

  const isSkipped = quest?.status === 'skipped';

  // Different banner content for completed vs skipped quests
  const getBanner = () => {
    if (isSkipped) {
      return {
        title: "It's okay to step back",
        emoji: '🌿',
        subtitle: quest?.title || '',
        message: "Taking a moment to reflect — even when things didn't go as planned — is a powerful habit.",
      };
    }
    return {
      title: 'Quest Complete!',
      emoji: '🎉',
      subtitle: quest?.title || '',
      message: "Amazing work! Let's take a moment to reflect on how it went.",
    };
  };

  // Adaptive support messages to appear after their mood is selected (written by AI)
  const getSupportMessage = () => {
    if (!formData.mood_after) return null;

    const messages = {
      very_low: {
        text: "It's completely okay to feel this way. The fact that you showed up and tried says a lot about your strength. Be gentle with yourself today. ",
        type: 'comfort',
      },
      low: {
        text: "Some days are harder than others, and that's normal. You still made progress by being here. Take things one step at a time. ",
        type: 'comfort',
      },
      neutral: {
        text: "Steady and consistent — that's a great place to be. Not every day needs to feel amazing. You're doing well. ",
        type: 'encourage',
      },
      good: {
        text: "That's wonderful! Remember this feeling — you earned it through your effort. Keep it up! ",
        type: 'motivate',
      },
      great: {
        text: "Amazing! You're on fire! Moments like these remind you what you're capable of. Celebrate this win! ",
        type: 'celebrate',
      },
    };

    return messages[formData.mood_after];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createReflection({
        quest_id: id,
        ...formData,
      });
      // Show the confirmation screen before redirecting to main screen
      setSaved(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error saving reflection:', error);
    } finally {
      setLoading(false);
    }
  };

  // Allow users to skip reflection entirely
  const handleSkip = () => {
    navigate('/dashboard');
  };

  const banner = getBanner();
  const supportMessage = getSupportMessage();

  // Confirmation screen shown after saving a reflection
  if (saved) {
    return (
      <div className="reflection-page">
        <div className="reflection-saved">
          <div className="saved-icon">🌟</div>
          <h2>Reflection Saved!</h2>
          <p>Taking time to reflect is a powerful habit. Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reflection-page">
      <div className="reflection-header">
        <div className={`quest-complete-banner ${isSkipped ? 'banner-skipped' : ''}`}>
          <h1>{banner.title} {banner.emoji}</h1>
          <p className="banner-quest-title">{banner.subtitle}</p>
          <p className="banner-message">{banner.message}</p>
        </div>
      </div>

      <div className="completion-bar"></div>

      <div className="reflection-card">
        <h2>Reflection</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>How did you feel before this quest?</label>
            <div className="mood-selector">
              {moods.map((mood) => (
                <div
                  key={mood.value}
                  className={`mood-option ${formData.mood_before === mood.value ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, mood_before: mood.value })}
                >
                  <div style={{ fontSize: '1.5rem' }}>{mood.label}</div>
                  <div>{mood.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>How do you feel now?</label>
            <div className="mood-selector">
              {moods.map((mood) => (
                <div
                  key={mood.value}
                  className={`mood-option ${formData.mood_after === mood.value ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, mood_after: mood.value })}
                >
                  <div style={{ fontSize: '1.5rem' }}>{mood.label}</div>
                  <div>{mood.text}</div>
                </div>
              ))}
            </div>
          </div>

          {supportMessage && (
            <div className={`support-message support-${supportMessage.type}`}>
              <p>{supportMessage.text}</p>
            </div>
          )}

          <div className="form-group">
            <label>{isSkipped ? "What made this quest difficult today?" : "How did it go? Any thoughts?"}</label>
            <textarea
              placeholder={isSkipped ? "No pressure — even a few words help..." : "Share your thoughts on this quest..."}
              value={formData.reflection_text}
              onChange={(e) => setFormData({ ...formData, reflection_text: e.target.value })}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>{isSkipped ? "Is there anything that would help next time?" : "Any challenges you faced?"}</label>
            <textarea
              placeholder={isSkipped ? "Maybe a shorter duration, different time of day..." : "What was difficult or unexpected?"}
              value={formData.challenge_faced}
              onChange={(e) => setFormData({ ...formData, challenge_faced: e.target.value })}
              rows="2"
            />
          </div>
          <div className="form-group">
            <label>Would you try this quest again?</label>
            <div className="mood-selector">
              <div
                className={`mood-option ${formData.would_repeat === true ? 'selected' : ''}`}
                onClick={() => setFormData({ ...formData, would_repeat: true })}
              >
                👍 Yes
              </div>
              <div
                className={`mood-option ${formData.would_repeat === false ? 'selected' : ''}`}
                onClick={() => setFormData({ ...formData, would_repeat: false })}
              >
                👎 No
              </div>
            </div>
          </div>
          <div className="reflection-actions">
            <button type="button" className="btn-secondary" onClick={handleSkip}>
              Skip Reflection
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Reflection 🌟'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReflectionPrompt;