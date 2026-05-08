import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const VerifyOTP: React.FC = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const mobileNumber = localStorage.getItem('otpMobile') || 'your mobile number';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const tempToken = localStorage.getItem('tempToken');
      if (!tempToken) {
        setError('Session expired. Please login again.');
        setLoading(false);
        return;
      }

      const response = await api.post('/auth/verify-otp', { tempToken, otp });

      // Clear temp data
      localStorage.removeItem('tempToken');
      localStorage.removeItem('otpMobile');

      login(response.data.token, response.data.user);
      navigate('/vault');
    } catch (err: any) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    localStorage.removeItem('tempToken');
    localStorage.removeItem('otpMobile');
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <h2 style={styles.title}>Verify OTP</h2>
        <p style={styles.subtitle}>
          An OTP has been sent to {mobileNumber}
        </p>
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Enter 6-digit OTP</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              style={styles.input}
              placeholder="123456"
              required
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading || otp.length !== 6}>
            {loading ? 'Verifying...' : 'Verify & Login'}
          </button>
        </form>

        <button onClick={handleBackToLogin} style={styles.backButton}>
          Back to Login
        </button>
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
    marginBottom: '0.5rem',
    color: '#333',
  },
  subtitle: {
    textAlign: 'center' as const,
    marginBottom: '2rem',
    color: '#666',
    fontSize: '0.95rem',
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
    fontSize: '1.2rem',
    textAlign: 'center' as const,
    letterSpacing: '0.3rem',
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
  backButton: {
    marginTop: '1rem',
    backgroundColor: 'transparent',
    color: '#667eea',
    border: 'none',
    fontSize: '0.9rem',
    cursor: 'pointer',
    textAlign: 'center' as const,
    width: '100%',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '0.75rem',
    borderRadius: '6px',
    marginBottom: '1rem',
  },
};

export default VerifyOTP;
