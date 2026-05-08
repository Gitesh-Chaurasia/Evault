import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    alternateEmail: '',
    mobileNumber: '',
    alternateMobile: '',
    aadharNumber: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      const response = await api.post('/auth/register', registerData);
      login(response.data.token, response.data.user);
      navigate('/vault');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <h2 style={styles.title}>Create Your Digital Vault</h2>
        {error && <div style={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Email <span style={styles.optional}>(optional)</span></label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              placeholder="your@email.com (optional)"
            />
          </div>

          {/* Recovery callout */}
          <div style={styles.callout}>
            <span style={styles.calloutIcon}>🔒</span>
            <div>
              <strong style={styles.calloutTitle}>Protect yourself if your phone is stolen</strong>
              <p style={styles.calloutText}>
                Adding an alternate mobile or email lets you block your SIM and get a new one in <strong>~30 minutes</strong> — instead of 2–3 days — through our telecom partners. Highly recommended!
              </p>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Alternate Email <span style={styles.optional}>(for SIM recovery)</span></label>
            <input
              type="email"
              name="alternateEmail"
              value={formData.alternateEmail}
              onChange={handleChange}
              style={styles.input}
              placeholder="backup@email.com"
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Mobile Number</label>
            <input
              type="tel"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Alternate Mobile <span style={styles.optional}>(for SIM recovery)</span></label>
            <input
              type="tel"
              name="alternateMobile"
              value={formData.alternateMobile}
              onChange={handleChange}
              style={styles.input}
              placeholder="Optional backup phone number"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Aadhar Number</label>
            <input
              type="text"
              name="aadharNumber"
              value={formData.aadharNumber}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Date of Birth</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>
          
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Creating Vault...' : 'Create Vault'}
          </button>
        </form>
        
        <p style={styles.linkText}>
          Already have a vault? <Link to="/login" style={styles.link}>Login</Link>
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
    maxWidth: '450px',
    maxHeight: '90vh',
    overflowY: 'auto' as const,
  },
  title: {
    textAlign: 'center' as const,
    marginBottom: '2rem',
    color: '#333',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  label: {
    fontWeight: 'bold',
    color: '#555',
    fontSize: '0.9rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '0.95rem',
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
    marginTop: '1rem',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '0.75rem',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  linkText: {
    textAlign: 'center' as const,
    marginTop: '1rem',
    color: '#666',
    fontSize: '0.9rem',
  },
  link: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  optional: {
    color: '#888',
    fontWeight: 'normal',
    fontSize: '0.8rem',
  },
  callout: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
    backgroundColor: '#eef2ff',
    border: '1px solid #c7d2fe',
    borderRadius: '8px',
    padding: '0.85rem 1rem',
    marginTop: '0.25rem',
  },
  calloutIcon: {
    fontSize: '1.2rem',
    flexShrink: 0 as const,
    marginTop: '0.1rem',
  },
  calloutTitle: {
    color: '#3730a3',
    fontSize: '0.85rem',
    display: 'block',
    marginBottom: '0.25rem',
  },
  calloutText: {
    color: '#4338ca',
    fontSize: '0.8rem',
    margin: 0,
    lineHeight: 1.5,
  },
};

export default Register;
