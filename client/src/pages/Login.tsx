import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Login: React.FC = () => {
  const [loginMethod, setLoginMethod] = useState<'email' | 'mobile'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.requiresOTP) {
        localStorage.setItem('tempToken', response.data.tempToken);
        localStorage.setItem('otpMobile', response.data.mobileNumber || '');
        navigate('/verify-otp');
      } else {
        login(response.data.token, response.data.user);
        navigate('/vault');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login-mobile', { mobileNumber });
      
      localStorage.setItem('tempToken', response.data.tempToken);
      localStorage.setItem('otpMobile', response.data.mobileNumber || '');
      navigate('/verify-otp');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <h2 style={styles.title}>Login to Your Vault</h2>
        {error && <div style={styles.error}>{error}</div>}

        {/* Login Method Tabs */}
        <div style={styles.tabContainer}>
          <button
            style={{
              ...styles.tab,
              ...(loginMethod === 'email' ? styles.activeTab : {}),
            }}
            onClick={() => setLoginMethod('email')}
          >
            Email + Password
          </button>
          <button
            style={{
              ...styles.tab,
              ...(loginMethod === 'mobile' ? styles.activeTab : {}),
            }}
            onClick={() => setLoginMethod('mobile')}
          >
            Mobile + OTP
          </button>
        </div>
        
        {loginMethod === 'email' ? (
          <form onSubmit={handleEmailLogin} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                placeholder="you@example.com"
                required
              />
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                placeholder="Enter your password"
                required
              />
            </div>
            
            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Logging in...' : 'Continue'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMobileLogin} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Mobile Number</label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                style={styles.input}
                placeholder="8934996511"
                maxLength={10}
                required
              />
            </div>
            
            <button type="submit" style={styles.button} disabled={loading || mobileNumber.length !== 10}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        )}
        
        <p style={styles.linkText}>
          Don't have a vault? <Link to="/register" style={styles.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 70px)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: '3rem',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    width: '100%',
    maxWidth: '400px',
  },
  title: {
    textAlign: 'center' as const,
    marginBottom: '1.5rem',
    color: '#333',
  },
  tabContainer: {
    display: 'flex',
    marginBottom: '1.5rem',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid #ddd',
  },
  tab: {
    flex: 1,
    padding: '0.75rem',
    border: 'none',
    backgroundColor: '#f5f5f5',
    cursor: 'pointer',
    fontWeight: 'bold',
    color: '#666',
    fontSize: '0.9rem',
  },
  activeTab: {
    backgroundColor: '#667eea',
    color: '#fff',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  label: {
    fontWeight: 'bold',
    color: '#555',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  button: {
    backgroundColor: '#667eea',
    color: '#fff',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '0.75rem',
    borderRadius: '6px',
    marginBottom: '1rem',
  },
  linkText: {
    textAlign: 'center' as const,
    marginTop: '1rem',
    color: '#666',
  },
  link: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
};

export default Login;
