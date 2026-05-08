import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div style={styles.page}>
      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Digital Vault</h1>
          <p style={styles.heroSubtitle}>
            Your documents. Your identity. Your control. Store, verify, and share your credentials securely without ever exposing your raw data.
          </p>
          <div style={styles.heroCta}>
            {isAuthenticated ? (
              <Link to="/vault" style={styles.btnPrimary}>Access Your Vault</Link>
            ) : (
              <>
                <Link to="/register" style={styles.btnPrimary}>Create Your Vault</Link>
                <Link to="/login" style={styles.btnOutline}>Login</Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={styles.section}>
        <div style={styles.sectionInner}>
          <h2 style={styles.sectionTitle}>How It Works</h2>
          <div style={styles.steps}>
            <div style={styles.step}>
              <div style={styles.stepNum}>1</div>
              <h3 style={styles.stepTitle}>Upload Documents</h3>
              <p style={styles.stepDesc}>Securely store your Aadhaar, PAN, passport and other identity documents with end-to-end encryption.</p>
            </div>
            <div style={styles.step}>
              <div style={styles.stepNum}>2</div>
              <h3 style={styles.stepTitle}>Request Verification</h3>
              <p style={styles.stepDesc}>Submit your documents for verification by trusted verifiers without revealing your actual data.</p>
            </div>
            <div style={styles.step}>
              <div style={styles.stepNum}>3</div>
              <h3 style={styles.stepTitle}>Share Proof</h3>
              <p style={styles.stepDesc}>Generate zero-knowledge proofs to third parties that verify your identity without exposing sensitive details.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section style={{...styles.section, backgroundColor: '#f8f9fa'}}>
        <div style={styles.sectionInner}>
          <h2 style={styles.sectionTitle}>Platforms & Use Cases</h2>
          <div style={styles.grid}>
            {useCases.map((uc) => (
              <div key={uc.title} style={styles.card}>
                <div style={styles.cardIcon}>{uc.icon}</div>
                <h3 style={styles.cardTitle}>{uc.title}</h3>
                <p style={styles.cardDesc}>{uc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const useCases = [
  {
    icon: '🛡️',
    title: 'Zero-Knowledge Verification',
    desc: 'Prove your identity to any third party without revealing your actual document data. Share only what is necessary.',
  },
  {
    icon: '📱',
    title: 'Telecom Services',
    desc: 'Instant SIM activation and mobile KYC using verified vault credentials. No physical document submission needed.',
  },
  {
    icon: '🏦',
    title: 'Banking & Finance',
    desc: 'Open accounts, apply for loans, and complete KYC digitally with verified identity proofs from your vault.',
  },
  {
    icon: '🏛️',
    title: 'Government Services',
    desc: 'Access e-governance portals, file taxes, and apply for certificates with verified digital identity.',
  },
  {
    icon: '🏥',
    title: 'Healthcare',
    desc: 'Verify patient identity and insurance coverage without carrying physical cards or documents to hospitals.',
  },
  {
    icon: '🎓',
    title: 'Education',
    desc: 'Submit verified degree certificates and transcripts for admissions and employment background checks.',
  },
];

const styles: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  hero: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    color: '#fff',
    padding: '6rem 2rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: 800,
    marginBottom: '1rem',
    letterSpacing: '-0.02em',
  },
  heroSubtitle: {
    fontSize: '1.25rem',
    lineHeight: 1.6,
    color: '#b8c5d6',
    marginBottom: '2.5rem',
  },
  heroCta: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  btnPrimary: {
    backgroundColor: '#e94560',
    color: '#fff',
    padding: '0.875rem 2rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '1rem',
    transition: 'background 0.2s',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    color: '#fff',
    padding: '0.875rem 2rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '1rem',
    border: '1px solid rgba(255,255,255,0.3)',
  },
  section: {
    padding: '4rem 2rem',
  },
  sectionInner: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: '2rem',
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: '3rem',
    color: '#1a1a2e',
  },
  steps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '2rem',
  },
  step: {
    textAlign: 'center',
    padding: '1.5rem',
  },
  stepNum: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#e94560',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '1.25rem',
    margin: '0 auto 1rem',
  },
  stepTitle: {
    fontSize: '1.15rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
    color: '#1a1a2e',
  },
  stepDesc: {
    color: '#555',
    lineHeight: 1.5,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '2rem',
    border: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  cardIcon: {
    fontSize: '2rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
    color: '#1a1a2e',
  },
  cardDesc: {
    color: '#555',
    lineHeight: 1.5,
    fontSize: '0.95rem',
  },
};

export default Home;
