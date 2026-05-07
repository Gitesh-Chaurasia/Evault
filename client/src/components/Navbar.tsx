import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, isVerifier, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // If admin/verifier is logged in, show admin portal navigation
  const isAdminLoggedIn = isAuthenticated && (isAdmin || isVerifier);

  return (
    <nav style={isAdminLoggedIn ? styles.adminNavbar : styles.navbar}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          {isAdminLoggedIn ? 'Admin Portal' : 'Digital Vault'}
        </Link>
        
        <div style={styles.links}>
          {isAdminLoggedIn ? (
            <>
              <Link to="/admin" style={styles.adminNavLink}>Dashboard</Link>
              <Link to="/admin" style={styles.adminNavLink}>Verification Requests</Link>
              <Link to="/admin" style={styles.adminNavLink}>Blockchain Ledger</Link>
              <span style={styles.adminUserInfo}>
                {user?.fullName} (Admin)
              </span>
              <button onClick={handleLogout} style={styles.adminLogoutBtn}>
                Logout
              </button>
            </>
          ) : isAuthenticated ? (
            <>
              <Link to="/vault" style={styles.link}>My Vault</Link>
              <Link to="/history" style={styles.link}>Access History</Link>
              <span style={styles.userInfo}>
                {user?.fullName} ({user?.did?.substring(0, 12)}...)
              </span>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" style={styles.link}>Create Vault</Link>
              <Link to="/admin-login" style={styles.adminLink}>Admin Login</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: '#1a1a2e',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  adminNavbar: {
    backgroundColor: '#c0392b',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 2rem',
  },
  logo: {
    color: '#fff',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: '#fff',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
  },
  adminNavLink: {
    color: '#fff',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
    fontWeight: '500',
  },
  userInfo: {
    color: '#a0a0a0',
    fontSize: '0.9rem',
  },
  adminUserInfo: {
    color: '#ffd700',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  logoutBtn: {
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  adminLogoutBtn: {
    backgroundColor: '#fff',
    color: '#c0392b',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  adminLink: {
    color: '#e74c3c',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
    fontWeight: 'bold',
  },
};

export default Navbar;
