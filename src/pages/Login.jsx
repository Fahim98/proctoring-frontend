import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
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
      // 1. Send the request to your local Node backend
      const response = await axios.post('http://localhost:5000/api/auth/login', credentials);
      
      // 2. Extract the token and user data from the response
      const { token, name } = response.data;

      // 3. Save the token to local storage
      localStorage.setItem('token', token);
      localStorage.setItem('userName', name);

      // 4. Redirect to the exam room
      navigate('/exam');
    } catch (err) {
      // Handle errors (like wrong password or user not found)
      setError(err.response?.data?.message || 'Something went wrong during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5', fontFamily: 'sans-serif' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Examinee Login</h2>
        
        {/* Display Error Messages */}
        {error && <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <input 
            type="email" 
            name="email" 
            placeholder="Email Address" 
            value={credentials.email} 
            onChange={handleChange} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '1rem' }}
          />
          
          <input 
            type="password" 
            name="password" 
            placeholder="Password" 
            value={credentials.password} 
            onChange={handleChange} 
            required 
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '1rem' }}
          />
          
          <button 
            type="submit" 
            disabled={loading}
            style={{ padding: '12px', backgroundColor: loading ? '#9e9e9e' : '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}
          >
            {loading ? 'Authenticating...' : 'Login & Start Exam'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          Need an account? <Link to="/register" style={{ color: '#2e7d32', textDecoration: 'none' }}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;