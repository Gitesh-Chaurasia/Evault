import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.title}>Digital Vault - Zero-Knowledge Verification</h1>
        <p style={styles.subtitle}>
          Securely store your documents and verify your identity without sharing your personal data
        </p>
        
        <div style={styles.features}>
          <div style={styles.featureCard}>
            <h3>🔐 Secure Storage</h3>
            <p>Your documents are encrypted and stored securely with military-grade encryption</p>
          </div>
          
          <div style={styles.featureCard}>
            <h3>🆔 Unique DID</h3>
            <p>Get a unique Digital Identifier that represents your identity across platforms</p>
          </div>
          
          <div style={styles.featureCard}>
            <h3>🔍 Zero-Knowledge</h3>
            <p>Verify your credentials without revealing your actual data to third parties</p>
          </div>
          
          <div style={styles.featureCard}>
            <h3>⛓️ Blockchain</h3>
            <p>Distributed verification system with immutable blockchain ledger</p>
          </div>
          
          <div style={styles.featureCard}>
            <h3>📜 Access History</h3>
            <p>Complete audit trail of all access and verification attempts</p>
          </div>
          
          <div style={styles.featureCard}>
            <h3>🔐 Multi-Factor Auth</h3>
            <p>Enhanced security with 2FA and biometric authentication</p>
          </div>
        </div>
        
        <div style={styles.cta}>
          {isAuthenticated ? (
            <Link to="/vault" style={styles.primaryButton}>
              Access Your Vault
            </Link>
          ) : (
            <>
              <Link to="/register" style={styles.primaryButton}>
                Create Your Vault
              </Link>
              <Link to="/login" style={styles.secondaryButton}>
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 70px)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  hero: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '4rem 2rem',
    textAlign: 'center' as const,
  },
  title: {
    color: '#fff',
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  subtitle: {
    color: '#fff',
    fontSize: '1.2rem',
    marginBottom: '3rem',
    opacity: 0.9,
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
    marginBottom: '3rem',
  },
  featureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: '2rem',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  cta: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#fff',
    color: '#667eea',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1.1rem',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: '#fff',
    padding: '1rem 2rem',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    border: '2px solid #fff',
  },
};

export default Home;
