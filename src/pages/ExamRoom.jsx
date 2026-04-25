import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import axios from 'axios';
import './ExamRoom.css'; // Import our new TCS iON styles

const ExamRoom = () => {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // TCS iON State Tracking
  const [answers, setAnswers] = useState({}); // Stores selected options
  const [questionStatus, setQuestionStatus] = useState([]); // Tracks 'answered', 'not-answered', 'not-visited'
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes in seconds
  const [warnings, setWarnings] = useState(0);
  const [userName, setUserName] = useState('Candidate');

  // Fetch Data & Setup
  useEffect(() => {
    const fetchQuestions = async () => {
      const token = localStorage.getItem('token');
      const name = localStorage.getItem('userName');
      if (name) setUserName(name);

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await axios.get('http://localhost:5000/api/questions', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setQuestions(response.data);
        
        // Initialize all questions as 'not-visited' except the first one
        const initialStatus = new Array(response.data.length).fill('not-visited');
        if (response.data.length > 0) initialStatus[0] = 'not-answered';
        setQuestionStatus(initialStatus);
        
        setLoading(false);
      } catch (err) {
        setError('Failed to load exam. Please log in again.');
        localStorage.removeItem('token');
        navigate('/login');
      }
    };
    fetchQuestions();
  }, [navigate]);

  // Timer Logic
  useEffect(() => {
    if (loading) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          alert("Time is up! Auto-submitting exam.");
          // Trigger submit logic here later
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading]);

  // Proctoring Logic
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarnings((prev) => prev + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Interaction Handlers
  const handleOptionSelect = (optionIndex) => {
    setAnswers({ ...answers, [currentIndex]: optionIndex });
  };

  const clearResponse = () => {
    const newAnswers = { ...answers };
    delete newAnswers[currentIndex];
    setAnswers(newAnswers);
  };

  const handleSaveAndNext = () => {
    const newStatus = [...questionStatus];
    
    // Mark current as answered if an option is selected, else not-answered
    if (answers[currentIndex] !== undefined) {
      newStatus[currentIndex] = 'answered';
    } else {
      newStatus[currentIndex] = 'not-answered';
    }

    // Move to next question and mark it as visited (not-answered) if it was previously not-visited
    if (currentIndex < questions.length - 1) {
      if (newStatus[currentIndex + 1] === 'not-visited') {
        newStatus[currentIndex + 1] = 'not-answered';
      }
      setCurrentIndex(currentIndex + 1);
    }
    
    setQuestionStatus(newStatus);
  };

  const jumpToQuestion = (index) => {
    const newStatus = [...questionStatus];
    // Before jumping, ensure the current question isn't left as 'not-visited'
    if (newStatus[currentIndex] === 'not-visited') {
      newStatus[currentIndex] = 'not-answered';
    }
    // Mark the target question as 'not-answered' if it hasn't been visited yet
    if (newStatus[index] === 'not-visited') {
      newStatus[index] = 'not-answered';
    }
    setQuestionStatus(newStatus);
    setCurrentIndex(index);
  };

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Loading Exam Environment...</div>;
  if (error) return <div style={{ padding: '50px', color: 'red' }}>{error}</div>;

  const currentQ = questions[currentIndex];

  return (
    <div className="exam-container">
      {/* Left Main Area */}
      <div className="main-section">
        <div className="exam-header">
          <span>Technical Assessment Mock</span>
        </div>
        
        {warnings > 0 && (
          <div className="proctoring-alert">
            WARNING: Unfair means detected (Tab switch). Warning Count: {warnings}
          </div>
        )}

        <div className="question-area">
          <div className="question-header">
            Question No. {currentIndex + 1}
          </div>
          <div className="question-text">
            {currentQ.text}
          </div>
          <div className="options-container">
            {currentQ.options.map((option, idx) => (
              <label key={idx} className="option-label">
                <input 
                  type="radio" 
                  name={`question-${currentIndex}`}
                  checked={answers[currentIndex] === idx}
                  onChange={() => handleOptionSelect(idx)}
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <div className="action-bar">
          <div>
            <button className="btn btn-clear" onClick={clearResponse}>Clear Response</button>
          </div>
          <div>
            <button className="btn btn-save" onClick={handleSaveAndNext}>
              Save & Next
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="sidebar">
        <div className="timer-section">
          Time Left: <span className={`timer-text ${timeLeft < 300 ? 'timer-warning' : ''}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
        
        <div className="profile-section">
          <div className="webcam-wrapper">
            <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width="120" height="120" style={{ objectFit: 'cover' }}/>
          </div>
          <div className="candidate-name">{userName}</div>
        </div>

        <div className="palette-section">
          <div className="palette-title">Question Palette</div>
          <div className="palette-grid">
            {questions.map((_, idx) => (
              <div 
                key={idx}
                onClick={() => jumpToQuestion(idx)}
                className={`palette-btn ${questionStatus[idx]} ${currentIndex === idx ? 'active' : ''}`}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamRoom;