import React, { useState, useEffect, useRef } from 'react';
import Webcam from 'react-webcam';
import { dummyQuestions } from '../data/questions';

const ExamRoom = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [warnings, setWarnings] = useState(0);
  const webcamRef = useRef(null);

  // Basic Proctoring: Detect if user switches tabs or leaves the window
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarnings((prev) => prev + 1);
        alert("Warning: You have switched tabs or minimized the window. This has been logged.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const question = dummyQuestions[currentQuestion];

  return (
    <div style={{ display: 'flex', padding: '20px', gap: '20px', fontFamily: 'sans-serif' }}>
      
      {/* Main Exam Area */}
      <div style={{ flex: 3 }}>
        <h2>Technical Assessment</h2>
        <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h3>Question {currentQuestion + 1} of {dummyQuestions.length}</h3>
          <p style={{ fontSize: '1.2rem' }}>{question.text}</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
            {question.options.map((option, index) => (
              <button key={index} style={{ padding: '10px', textAlign: 'left', cursor: 'pointer' }}>
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Proctoring Sidebar */}
      <div style={{ flex: 1, borderLeft: '2px solid #eee', paddingLeft: '20px' }}>
        <div style={{ position: 'sticky', top: '20px' }}>
          <div style={{ borderRadius: '8px', overflow: 'hidden', backgroundColor: '#000' }}>
            {/* Webcam Feed */}
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              width="100%"
            />
          </div>
          
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: warnings > 0 ? '#ffebee' : '#e8f5e9', borderRadius: '8px' }}>
            <h4 style={{ margin: 0, color: warnings > 0 ? '#c62828' : '#2e7d32' }}>
              Proctoring Status: Active
            </h4>
            <p>Warnings: <strong>{warnings}</strong></p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ExamRoom;