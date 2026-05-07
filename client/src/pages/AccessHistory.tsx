import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface HistoryEntry {
  _id: string;
  action: string;
  actor: {
    type: string;
    actorName: string;
  };
  resource: {
    resourceType: string;
    resourceName: string;
  };
  result: string;
  timestamp: string;
  details: {
    ipAddress: string;
    documentType?: string;
  };
}

const AccessHistory: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [filter]);

  const fetchHistory = async () => {
    try {
      const params = filter !== 'all' ? { action: filter } : {};
      const response = await api.get('/access-history', { params });
      setHistory(response.data.history);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Failed to fetch access history:', error);
    } finally {
      setLoading(false);
    }
  };

  const actionLabels: Record<string, string> = {
    document_upload: 'Document Upload',
    verification_request: 'Verification Request',
    document_verified: 'Document Verified',
    document_rejected: 'Document Rejected',
    third_party_query: 'Third Party Query',
    admin_access: 'Admin Access',
    vault_created: 'Vault Created',
    login: 'Login',
    logout: 'Logout',
    two_factor_enabled: '2FA Enabled',
    two_factor_disabled: '2FA Disabled',
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'success':
        return '#27ae60';
      case 'failure':
        return '#e74c3c';
      case 'pending':
        return '#f39c12';
      case 'blocked':
        return '#c0392b';
      default:
        return '#666';
    }
  };

  if (loading) return <div style={styles.loading}>Loading access history...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Access History</h1>
      <p style={styles.subtitle}>Complete audit trail of all vault activities</p>

      <div style={styles.summarySection}>
        <h2 style={styles.sectionTitle}>Activity Summary</h2>
        <div style={styles.summaryGrid}>
          {Object.entries(summary).map(([action, count]) => (
            <div key={action} style={styles.summaryCard}>
              <h3 style={styles.summaryValue}>{count}</h3>
              <p style={styles.summaryLabel}>{actionLabels[action] || action}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.filterSection}>
        <label style={styles.filterLabel}>Filter by Action:</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={styles.filterSelect}
        >
          <option value="all">All Actions</option>
          {Object.entries(actionLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.historySection}>
        <h2 style={styles.sectionTitle}>Activity Log</h2>
        {history.length === 0 ? (
          <p style={styles.emptyState}>No activity found</p>
        ) : (
          <div style={styles.historyList}>
            {history.map((entry) => (
              <div key={entry._id} style={styles.historyCard}>
                <div style={styles.historyHeader}>
                  <h3 style={styles.actionTitle}>
                    {actionLabels[entry.action] || entry.action}
                  </h3>
                  <span
                    style={{
                      ...styles.resultBadge,
                      backgroundColor: getResultColor(entry.result),
                    }}
                  >
                    {entry.result.toUpperCase()}
                  </span>
                </div>
                <div style={styles.historyDetails}>
                  <p><strong>Actor:</strong> {entry.actor.actorName} ({entry.actor.type})</p>
                  <p><strong>Resource:</strong> {entry.resource.resourceName} ({entry.resource.resourceType})</p>
                  <p><strong>Timestamp:</strong> {new Date(entry.timestamp).toLocaleString()}</p>
                  {entry.details.documentType && (
                    <p><strong>Document Type:</strong> {entry.details.documentType}</p>
                  )}
                  {entry.details.ipAddress && (
                    <p><strong>IP Address:</strong> {entry.details.ipAddress}</p>
                  )}
                </div>
              </div>
            ))}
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
  sectionTitle: {
    marginBottom: '1rem',
  },
  summarySection: {
    marginBottom: '3rem',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
  },
  summaryValue: {
    fontSize: '2rem',
    color: '#667eea',
    marginBottom: '0.5rem',
  },
  summaryLabel: {
    color: '#666',
    fontSize: '0.9rem',
  },
  filterSection: {
    marginBottom: '2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  filterLabel: {
    fontWeight: 'bold',
    color: '#555',
  },
  filterSelect: {
    padding: '0.5rem 1rem',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  historySection: {
    marginBottom: '2rem',
  },
  emptyState: {
    textAlign: 'center' as const,
    color: '#999',
    padding: '4rem',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  historyCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  historyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  actionTitle: {
    fontSize: '1.1rem',
    marginBottom: '0.5rem',
  },
  resultBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    color: '#fff',
  },
  historyDetails: {
    color: '#666',
    fontSize: '0.95rem',
  },
  loading: {
    textAlign: 'center' as const,
    padding: '4rem',
    fontSize: '1.2rem',
  },
};

export default AccessHistory;
