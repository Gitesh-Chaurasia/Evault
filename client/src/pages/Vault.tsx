import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface Document {
  _id: string;
  documentType: string;
  documentName: string;
  status: string;
  metadata: {
    uploadDate: string;
    fileSize: number;
  };
}

const Vault: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'pending' | 'verified'>('pending');
  const [pendingDocuments, setPendingDocuments] = useState<Document[]>([]);
  const [verifiedDocuments, setVerifiedDocuments] = useState<Document[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    documentType: '',
    documentName: '',
    file: null as File | null,
  });

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const [pendingRes, verifiedRes] = await Promise.all([
        api.get('/documents/status/pending'),
        api.get('/documents/status/verified'),
      ]);
      setPendingDocuments(pendingRes.data.documents);
      setVerifiedDocuments(verifiedRes.data.documents);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadForm({ ...uploadForm, file: e.target.files[0] });
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('document', uploadForm.file);
    formData.append('documentType', uploadForm.documentType);
    formData.append('documentName', uploadForm.documentName);

    try {
      await api.post('/documents/upload', formData);
      setShowUploadModal(false);
      setUploadForm({ documentType: '', documentName: '', file: null });
      fetchDocuments();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const requestVerification = async (documentId: string) => {
    try {
      await api.post(`/documents/request-verification/${documentId}`);
      alert('Verification request submitted');
      fetchDocuments();
    } catch (error) {
      console.error('Verification request failed:', error);
      alert('Failed to request verification');
    }
  };

  const documentTypes = [
    'aadhar',
    'pan',
    'driving_license',
    'passport',
    'voter_id',
    'birth_certificate',
    'marksheet_10th',
    'marksheet_12th',
    'degree_certificate',
    'other',
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Digital Vault</h1>
          <p style={styles.subtitle}>DID: {user?.did}</p>
        </div>
        <button onClick={() => setShowUploadModal(true)} style={styles.uploadButton}>
          + Upload Document
        </button>
      </div>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('pending')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'pending' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'pending' ? '#fff' : '#333',
          }}
        >
          Pending Verification ({pendingDocuments.length})
        </button>
        <button
          onClick={() => setActiveTab('verified')}
          style={{
            ...styles.tab,
            backgroundColor: activeTab === 'verified' ? '#667eea' : '#f0f0f0',
            color: activeTab === 'verified' ? '#fff' : '#333',
          }}
        >
          Verified Documents ({verifiedDocuments.length})
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'pending' ? (
          <div>
            {pendingDocuments.length === 0 ? (
              <p style={styles.emptyState}>No pending documents</p>
            ) : (
              <div style={styles.documentGrid}>
                {pendingDocuments.map((doc) => (
                  <div key={doc._id} style={styles.documentCard}>
                    <h3 style={styles.documentTitle}>{doc.documentName}</h3>
                    <p style={styles.documentType}>{doc.documentType}</p>
                    <p style={styles.documentDate}>
                      Uploaded: {new Date(doc.metadata.uploadDate).toLocaleDateString()}
                    </p>
                    <div style={styles.documentActions}>
                      <button
                        onClick={() => requestVerification(doc._id)}
                        style={styles.verifyButton}
                      >
                        Request Verification
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            {verifiedDocuments.length === 0 ? (
              <p style={styles.emptyState}>No verified documents yet</p>
            ) : (
              <div style={styles.documentGrid}>
                {verifiedDocuments.map((doc) => (
                  <div key={doc._id} style={styles.documentCard}>
                    <div style={styles.verifiedBadge}>✓ Verified</div>
                    <h3 style={styles.documentTitle}>{doc.documentName}</h3>
                    <p style={styles.documentType}>{doc.documentType}</p>
                    <p style={styles.documentDate}>
                      Verified: {new Date(doc.metadata.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showUploadModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h2 style={styles.modalTitle}>Upload Document</h2>
            <form onSubmit={handleUpload} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Document Name</label>
                <input
                  type="text"
                  value={uploadForm.documentName}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentName: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Document Type</label>
                <select
                  value={uploadForm.documentType}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                  style={styles.input}
                  required
                >
                  <option value="">Select type</option>
                  {documentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type.replace(/_/g, ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>File (Image or PDF)</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*,.pdf"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.modalActions}>
                <button type="submit" style={styles.submitButton} disabled={loading}>
                  {loading ? 'Uploading...' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#666',
    fontSize: '1rem',
  },
  uploadButton: {
    backgroundColor: '#667eea',
    color: '#fff',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    cursor: 'pointer',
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
  documentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  documentCard: {
    backgroundColor: '#fff',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    position: 'relative' as const,
  },
  verifiedBadge: {
    position: 'absolute' as const,
    top: '1rem',
    right: '1rem',
    backgroundColor: '#27ae60',
    color: '#fff',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
  },
  documentTitle: {
    fontSize: '1.2rem',
    marginBottom: '0.5rem',
  },
  documentType: {
    color: '#666',
    marginBottom: '0.5rem',
  },
  documentDate: {
    color: '#999',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  documentActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  verifyButton: {
    backgroundColor: '#27ae60',
    color: '#fff',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  emptyState: {
    textAlign: 'center' as const,
    color: '#999',
    fontSize: '1.2rem',
    padding: '4rem',
  },
  modalOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '500px',
  },
  modalTitle: {
    marginBottom: '1.5rem',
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
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#667eea',
    color: '#fff',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e74c3c',
    color: '#fff',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};

export default Vault;
