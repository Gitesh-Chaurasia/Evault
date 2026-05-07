import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface Stats {
  totalUsers: number;
  totalDocuments: number;
  pendingVerifications: number;
  completedVerifications: number;
  totalVerifiers: number;
  blockchainBlocks: number;
}

interface VerificationRequest {
  _id: string;
  requestId: string;
  documentType: string;
  status: string;
  userId: { fullName: string; did: string };
  documentId: { documentName: string };
  assignedVerifiers: any[];
  consensus: { approvals: number; rejections: number };
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'verifications' | 'blockchain' | 'users'>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchStats();
    } else if (activeTab === 'verifications') {
      fetchVerificationRequests();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVerificationRequests = async () => {
    try {
      const response = await api.get('/admin/verification-requests');
      setVerificationRequests(response.data.requests);
    } catch (error) {
      console.error('Failed to fetch verification requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitVerdict = async (requestId: string, verdict: string) => {
    try {
      await api.post(`/verification/verdict/${requestId}`, { verdict, notes: '' });
      alert('Verdict submitted successfully');
      fetchVerificationRequests();
    } catch (error) {
      console.error('Failed to submit verdict:', error);
      alert('Failed to submit verdict');
    }
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Admin Dashboard</h1>
      <p style={styles.subtitle}>Welcome, {user?.fullName}</p>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'dashboard' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'dashboard' ? '#fff' : '#333',
          }}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('verifications')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'verifications' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'verifications' ? '#fff' : '#333',
          }}
        >
          Verifications
        </button>
        <button
          onClick={() => setActiveTab('blockchain')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'blockchain' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'blockchain' ? '#fff' : '#333',
          }}
        >
          Blockchain
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'users' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'users' ? '#fff' : '#333',
          }}
        >
          Users
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'dashboard' && stats && (
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.totalUsers}</h3>
              <p style={styles.statLabel}>Total Users</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.totalDocuments}</h3>
              <p style={styles.statLabel}>Total Documents</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.pendingVerifications}</h3>
              <p style={styles.statLabel}>Pending Verifications</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.completedVerifications}</h3>
              <p style={styles.statLabel}>Completed Verifications</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.totalVerifiers}</h3>
              <p style={styles.statLabel}>Total Verifiers</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statValue}>{stats.blockchainBlocks}</h3>
              <p style={styles.statLabel}>Blockchain Blocks</p>
            </div>
          </div>
        )}

        {activeTab === 'verifications' && (
          <div>
            <h2 style={styles.sectionTitle}>Verification Requests</h2>
            {verificationRequests.length === 0 ? (
              <p style={styles.emptyState}>No verification requests</p>
            ) : (
              <div style={styles.requestList}>
                {verificationRequests.map((request) => (
                  <div key={request._id} style={styles.requestCard}>
                    <div style={styles.requestHeader}>
                      <h3>{request.documentId.documentName}</h3>
                      <span style={styles.statusBadge}>{request.status}</span>
                    </div>
                    <p><strong>User:</strong> {request.userId.fullName}</p>
                    <p><strong>DID:</strong> {request.userId.did}</p>
                    <p><strong>Type:</strong> {request.documentType}</p>
                    <p><strong>Consensus:</strong> {request.consensus.approvals} Approved / {request.consensus.rejections} Rejected</p>
                    {request.status !== 'verified' && request.status !== 'rejected' && (
                      <div style={styles.actions}>
                        <button
                          onClick={() => submitVerdict(request.requestId, 'approved')}
                          style={styles.approveButton}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => submitVerdict(request.requestId, 'rejected')}
                          style={styles.rejectButton}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'blockchain' && (
          <div>
            <h2 style={styles.sectionTitle}>Blockchain Ledger</h2>
            <div style={styles.blockchainInfo}>
              <p>The blockchain ledger records all verification transactions in an immutable distributed database.</p>
              <div style={styles.blockchainFeatures}>
                <div style={styles.feature}>
                  <h3>⛓️ Immutable Records</h3>
                  <p>Once recorded, transactions cannot be altered</p>
                </div>
                <div style={styles.feature}>
                  <h3>🔗 Distributed Consensus</h3>
                  <p>Multiple verifiers must agree on transactions</p>
                </div>
                <div style={styles.feature}>
                  <h3>📜 Complete Audit Trail</h3>
                  <p>Full history of all verification activities</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2 style={styles.sectionTitle}>User Management</h2>
            <p>User management features coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#666',
    marginBottom: '2rem',
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  tab: {
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  content: {
    minHeight: '400px',
  },
  loading: {
    textAlign: 'center' as const,
    padding: '4rem',
    fontSize: '1.2rem',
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
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
  },
  statValue: {
    fontSize: '2.5rem',
    color: '#667eea',
    marginBottom: '0.5rem',
  },
  statLabel: {
    color: '#666',
    fontSize: '0.9rem',
  },
  sectionTitle: {
    marginBottom: '1.5rem',
  },
  emptyState: {
    textAlign: 'center' as const,
    color: '#999',
    padding: '4rem',
  },
  requestList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  requestCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  requestHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  statusBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    backgroundColor: '#f39c12',
    color: '#fff',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  approveButton: {
    backgroundColor: '#27ae60',
    color: '#fff',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  rejectButton: {
    backgroundColor: '#e74c3c',
    color: '#fff',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  blockchainInfo: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  blockchainFeatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginTop: '1.5rem',
  },
  feature: {
    padding: '1.5rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
};

export default AdminDashboard;
