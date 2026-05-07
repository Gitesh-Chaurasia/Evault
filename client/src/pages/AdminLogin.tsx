import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Check if user is admin or verifier
      if (!response.data.user.isAdmin && !response.data.user.isVerifier) {
        setError('Access denied. This portal is for admins and verifiers only.');
        setLoading(false);
        return;
      }
      
      if (response.data.requires2FA) {
        localStorage.setItem('tempToken', response.data.tempToken);
        localStorage.setItem('redirectAfter2FA', '/admin');
        navigate('/verify-2fa');
      } else {
        login(response.data.token, response.data.user);
        navigate('/admin');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <div style={styles.adminBadge}>
          🔐 Admin Portal
        </div>
        <h2 style={styles.title}>Admin Login</h2>
        <p style={styles.subtitle}>Secure access for administrators and verifiers</p>
        {error && <div style={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="admin@digitalvault.com"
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
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Authenticating...' : 'Login to Admin Panel'}
          </button>
        </form>
        
        <div style={styles.infoBox}>
          <p style={styles.infoText}>
            <strong>Test Credentials:</strong>
          </p>
          <p style={styles.infoText}>Admin: admin@digitalvault.com / admin123</p>
          <p style={styles.infoText}>Verifier: verifier@digitalvault.com / verifier123</p>
        </div>
        
        <p style={styles.linkText}>
          <Link to="/" style={styles.link}>← Back to Home</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 70px)',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: '3rem',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
    width: '100%',
    maxWidth: '450px',
  },
  adminBadge: {
    backgroundColor: '#e74c3c',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    textAlign: 'center' as const,
    marginBottom: '1rem',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  title: {
    textAlign: 'center' as const,
    marginBottom: '0.5rem',
    color: '#1a1a2e',
    fontSize: '2rem',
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
    color: '#333',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  button: {
    backgroundColor: '#1a1a2e',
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
    fontSize: '0.9rem',
  },
  infoBox: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '6px',
    marginTop: '1.5rem',
    border: '1px solid #e9ecef',
  },
  infoText: {
    color: '#555',
    fontSize: '0.85rem',
    margin: '0.25rem 0',
  },
  linkText: {
    textAlign: 'center' as const,
    marginTop: '1.5rem',
    color: '#666',
  },
  link: {
    color: '#1a1a2e',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
};

export default AdminLogin;
