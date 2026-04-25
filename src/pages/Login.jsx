import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', credentials);
      const { token, name } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('userName', name);
      navigate('/exam');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          Candidate Portal - Login
        </div>
        
        <div className="auth-body">
          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                name="email" 
                className="form-input"
                placeholder="Enter your registered email" 
                value={credentials.email} 
                onChange={handleChange} 
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                name="password" 
                className="form-input"
                placeholder="Enter your password" 
                value={credentials.password} 
                onChange={handleChange} 
                required 
              />
            </div>
            
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Authenticating...' : 'Login Securely'}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an assessment profile? <br/>
            <Link to="/register" className="auth-link">Register New Candidate</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;