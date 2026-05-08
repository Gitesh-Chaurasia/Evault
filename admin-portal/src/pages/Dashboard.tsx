import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface VerificationRequest {
  _id: string;
  requestId: string;
  documentType: string;
  status: string;
  userId: { fullName: string; did: string };
  documentId: { documentName: string; documentType: string; fileUrl: string } | null;
  createdAt: string;
  assignedVerifiers: Array<{
    verifierId: { fullName: string; email: string } | null;
    verdict: string;
  }>;
  verdicts: Array<{
    verifierId: string;
    verdict: string;
    comments: string;
  }>;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('verifications');
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [verdict, setVerdict] = useState('approve');
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'verifications') {
        const res = await api.get('/verification/pending');
        setRequests(res.data.requests || []);
      } else if (activeTab === 'dashboard') {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitVerdict = async (requestId: string) => {
    try {
      await api.post(`/verification/verdict/${requestId}`, {
        verdict: verdict === 'approve' ? 'approved' : 'rejected',
        notes: comments
      });
      alert('Verdict submitted successfully');
      setSelectedRequest(null);
      setComments('');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit verdict');
    }
  };

  const renderVerifications = () => (
    <div>
      <h2 style={styles.sectionTitle}>Pending Verification Requests</h2>
      {requests.length === 0 ? (
        <div style={styles.emptyState}>No pending verification requests</div>
      ) : (
        <div style={styles.requestsList}>
          {requests.map((req) => (
            <div key={req._id} style={styles.requestCard}>
              <div style={styles.requestHeader}>
                <span style={styles.requestId}>Request: {req.requestId}</span>
                <span style={styles.statusBadge}>{req.status}</span>
              </div>
              <p><strong>User:</strong> {req.userId?.fullName || 'Unknown'}</p>
              <p><strong>DID:</strong> {req.userId?.did || 'Unknown'}</p>
              <p><strong>Document:</strong> {req.documentType}</p>
              <p><strong>Assigned to:</strong> {req.assignedVerifiers?.[0]?.verifierId?.fullName || 'Unassigned'}</p>
              <p><strong>Submitted:</strong> {new Date(req.createdAt).toLocaleString()}</p>
              {req.documentId?.fileUrl && (
                <p>
                  <strong>File:</strong>{' '}
                  <a 
                    href={`http://localhost:5000${req.documentId.fileUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.fileLink}
                  >
                    View Document
                  </a>
                </p>
              )}
              
              {selectedRequest === req._id ? (
                <div style={styles.verdictForm}>
                  <select 
                    value={verdict} 
                    onChange={(e) => setVerdict(e.target.value)}
                    style={styles.select}
                  >
                    <option value="approve">Approve</option>
                    <option value="reject">Reject</option>
                  </select>
                  <textarea
                    placeholder="Comments (optional)"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    style={styles.textarea}
                  />
                  <div style={styles.buttonGroup}>
                    <button 
                      onClick={() => submitVerdict(req.requestId)}
                      style={styles.submitBtn}
                    >
                      Submit Verdict
                    </button>
                    <button 
                      onClick={() => setSelectedRequest(null)}
                      style={styles.cancelBtn}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setSelectedRequest(req._id)}
                  style={styles.actionBtn}
                >
                  Review & Verdict
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderDashboard = () => (
    <div>
      <h2 style={styles.sectionTitle}>System Overview</h2>
      {stats && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{stats.totalUsers || 0}</div>
            <div style={styles.statLabel}>Total Users</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{stats.totalDocuments || 0}</div>
            <div style={styles.statLabel}>Total Documents</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{stats.pendingVerifications || 0}</div>
            <div style={styles.statLabel}>Pending Verifications</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{stats.totalVerifiers || 0}</div>
            <div style={styles.statLabel}>Total Verifiers</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{stats.blockchainBlocks || 0}</div>
            <div style={styles.statLabel}>Blockchain Blocks</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div style={styles.container}>
      <nav style={styles.navbar}>
        <div style={styles.navContent}>
          <h1 style={styles.navTitle}>🔐 Admin Portal</h1>
          <div style={styles.navLinks}>
            <span style={styles.userName}>{user?.fullName} ({user?.isAdmin ? 'Admin' : 'Verifier'})</span>
            <button onClick={logout} style={styles.logoutBtn}>Logout</button>
          </div>
        </div>
      </nav>

      <div style={styles.mainContent}>
        <div style={styles.sidebar}>
          <button 
            style={activeTab === 'dashboard' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            style={activeTab === 'verifications' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('verifications')}
          >
            Verifications
          </button>
        </div>

        <div style={styles.content}>
          {loading ? (
            <div style={styles.loading}>Loading...</div>
          ) : (
            activeTab === 'dashboard' ? renderDashboard() : renderVerifications()
          )}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f6fa',
  },
  navbar: {
    backgroundColor: '#c0392b',
    color: '#fff',
    padding: '1rem 2rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  navContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navTitle: {
    margin: 0,
    fontSize: '1.5rem',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  userName: {
    fontWeight: 'bold',
    color: '#ffd700',
  },
  logoutBtn: {
    backgroundColor: '#fff',
    color: '#c0392b',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  mainContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    gap: '2rem',
    padding: '2rem',
  },
  sidebar: {
    width: '250px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  tab: {
    padding: '1rem',
    textAlign: 'left',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  activeTab: {
    padding: '1rem',
    textAlign: 'left',
    backgroundColor: '#c0392b',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  content: {
    flex: 1,
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    margin: '0 0 1.5rem 0',
    color: '#2c3e50',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
  },
  statCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '8px',
    textAlign: 'center',
    border: '2px solid #e0e0e0',
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#c0392b',
  },
  statLabel: {
    color: '#666',
    marginTop: '0.5rem',
  },
  requestsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  requestCard: {
    backgroundColor: '#f8f9fa',
    padding: '1.5rem',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  requestHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  requestId: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statusBadge: {
    backgroundColor: '#f39c12',
    color: '#fff',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.85rem',
  },
  fileLink: {
    color: '#2980b9',
    textDecoration: 'underline',
    fontWeight: 'bold',
  },
  actionBtn: {
    backgroundColor: '#c0392b',
    color: '#fff',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
    marginTop: '1rem',
  },
  verdictForm: {
    marginTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  select: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: '4px',
  },
  textarea: {
    padding: '0.5rem',
    fontSize: '1rem',
    borderRadius: '4px',
    minHeight: '80px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
  },
  submitBtn: {
    backgroundColor: '#27ae60',
    color: '#fff',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  cancelBtn: {
    backgroundColor: '#95a5a6',
    color: '#fff',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
  },
};

export default Dashboard;
