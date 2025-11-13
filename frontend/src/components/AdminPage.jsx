import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TimetableManager from './TimetableManager';
import UserManagement from './UserManagement';
import TeacherAssignment from './TeacherAssignment';

export default function AdminPage(){
  const [pending, setPending] = useState([]);
  const [pwd, setPwd] = useState('pass123');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminCreds, setAdminCreds] = useState({username: '', password: ''});
  const [activeTab, setActiveTab] = useState('registrations');

  const tabs = [
    { id: 'registrations', label: 'Pending Registrations', icon: '📋' },
    { id: 'users', label: 'User Management', icon: '👥' },
    { id: 'assignments', label: 'Teacher Assignments', icon: '📚' },
    { id: 'timetable', label: 'Timetable Management', icon: '📅' }
  ];

  const authenticateAdmin = () => {
    if (adminCreds.username === 'admin' && adminCreds.password === 'admin123') {
      setIsAuthenticated(true);
      setStatus('Authentication successful');
      fetchPending();
    } else {
      setStatus('Invalid credentials');
    }
  };

  const fetchPending = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/admin/pending`);
      if (res.data.success) {
        setPending(res.data.pending);
        setStatus(`Found ${res.data.pending.length} pending registrations`);
      } else {
        setStatus('Failed to fetch pending registrations');
      }
    } catch (err) {
      setStatus('Error fetching data: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const approve = async (userId) => {
    try {
      setIsLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/admin/approve`, { 
        userId, 
        password: pwd 
      });
      
      if (res.data.success) { 
        setStatus(`User ${userId} approved successfully`);
        fetchPending();
      } else {
        setStatus('Approval failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('Approval error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const reject = async (userId, reason = '') => {
    try {
      setIsLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/admin/reject`, {
        userId,
        reason: reason || 'Rejected by admin'
      });
      
      if (res.data.success) {
        setStatus(`User ${userId} rejected successfully`);
        fetchPending();
      } else {
        setStatus('Rejection failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('Rejection error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setPending([]);
    setStatus('');
    setAdminCreds({username: '', password: ''});
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPending();
    }
  }, [isAuthenticated]);

  return (
    <div className="modern-component-container">
      {/* Floating background elements */}
      <div className="floating-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      {!isAuthenticated ? (
        <>
          {/* Modern header */}
          <div className="modern-header">
            <div className="header-content">
              <div className="header-icon">
                <span className="icon-emoji">🔐</span>
              </div>
              <h1 className="gradient-text-primary">Admin Portal</h1>
              <p className="header-description">Secure administrative access</p>
            </div>
          </div>

          <div className="modern-card slideInUp auth-card">
            <div className="card-glow"></div>
            <div className="modern-card-header">
              <div className="header-icon-small">🔐</div>
              <h3 className="card-title-modern">Administrator Authentication</h3>
              <p className="card-subtitle">Enter your admin credentials to access the panel</p>
            </div>
            
            <div className="modern-card-content">
              <div className="auth-info-card">
                <div className="info-icon">ℹ️</div>
                <div className="info-content">
                  <h4>Default Credentials</h4>
                  <p><strong>Username:</strong> admin | <strong>Password:</strong> admin123</p>
                </div>
              </div>
              
              <div className="modern-form-group">
                <label className="modern-label">
                  <span className="label-icon">👤</span>
                  Username
                </label>
                <div className="input-wrapper">
                  <input 
                    className="modern-input"
                    placeholder="Enter admin username" 
                    value={adminCreds.username}
                    onChange={e => setAdminCreds({...adminCreds, username: e.target.value})}
                  />
                  <div className="input-effect"></div>
                </div>
              </div>
              
              <div className="modern-form-group">
                <label className="modern-label">
                  <span className="label-icon">🔒</span>
                  Password
                </label>
                <div className="input-wrapper">
                  <input 
                    className="modern-input"
                    placeholder="Enter admin password" 
                    type="password" 
                    value={adminCreds.password}
                    onChange={e => setAdminCreds({...adminCreds, password: e.target.value})}
                  />
                  <div className="input-effect"></div>
                </div>
              </div>
              
              <button 
                className="modern-btn-primary full-width large"
                onClick={authenticateAdmin}
                disabled={!adminCreds.username || !adminCreds.password}
              >
                <span className="btn-content">
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">🔓</span>
                      Sign In
                    </>
                  )}
                </span>
              </button>
              
              {status && (
                <div className={`modern-alert ${status.includes('successful') ? 'alert-success' : 'alert-error'}`}>
                  <div className="alert-content">
                    <div className="alert-icon">
                      {status.includes('successful') ? '✅' : '❌'}
                    </div>
                    <div className="alert-text">{status}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Modern header for authenticated admin */}
          <div className="modern-header">
            <div className="header-content">
              <div className="header-icon">
                <span className="icon-emoji">⚙️</span>
              </div>
              <h1 className="gradient-text-primary">Admin Dashboard</h1>
              <p className="header-description">System administration and management</p>
            </div>
          </div>

          {/* Modern Tab Navigation */}
          <div className="modern-admin-tabs">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                className={`modern-admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span className="tab-label">{tab.label}</span>
                {activeTab === tab.id && <div className="tab-indicator"></div>}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'registrations' && (
            <div className="modern-card slideInUp">
              <div className="card-glow"></div>
              <div className="modern-card-header">
                <div className="header-content-flex">
                  <div className="header-text">
                    <div className="header-icon-small">📋</div>
                    <h3 className="card-title-modern">Pending Registrations</h3>
                    <p className="card-subtitle">Review and approve new user registrations</p>
                  </div>
                  <button 
                    className="modern-btn-outline compact" 
                    onClick={logout}
                  >
                    <span className="btn-content">
                      <span className="btn-icon">🚪</span>
                      Logout
                    </span>
                  </button>
                </div>
              </div>

              <div className="modern-card-content">
                <div className="modern-form-group">
                  <label className="modern-label">
                    <span className="label-icon">🔑</span>
                    Default Password for New Users
                  </label>
                  <div className="input-wrapper">
                    <input 
                      className="modern-input"
                      placeholder="Default password" 
                      value={pwd}
                      onChange={e => setPwd(e.target.value)}
                    />
                    <div className="input-effect"></div>
                  </div>
                </div>

                {pending.length === 0 ? (
                  <div className="modern-empty-state">
                    <div className="empty-state-animation">
                      <div className="empty-icon">✅</div>
                      <div className="sparkle sparkle-1">✨</div>
                      <div className="sparkle sparkle-2">✨</div>
                    </div>
                    <h3 className="empty-title">No Pending Registrations</h3>
                    <p className="empty-description">All user registration requests have been processed.</p>
                  </div>
                ) : (
                  <div className="modern-table-container">
                    {/* Mobile Cards View */}
                    <div className="mobile-cards-view">
                      {pending.map((user, index) => (
                        <div key={user.userId} className="mobile-user-card" style={{'--animation-delay': `${index * 0.1}s`}}>
                          <div className="mobile-card-header">
                            <div className="user-avatar">
                              {user.faceImage ? (
                                <img src={user.faceImage} alt={user.name} className="face-preview" />
                              ) : (
                                <div className="avatar-placeholder">{user.name.charAt(0)}</div>
                              )}
                            </div>
                            <div className="user-info">
                              <h4 className="user-name">{user.name}</h4>
                              <p className="user-email">{user.email}</p>
                              <span className={`modern-badge ${user.role === 'teacher' ? 'primary' : 'secondary'}`}>
                                {user.role === 'teacher' ? '👨‍🏫 Teacher' : '🎓 Student'}
                              </span>
                            </div>
                          </div>
                          <div className="mobile-card-actions">
                            <button 
                              className="modern-btn-success compact mobile-btn"
                              onClick={() => approve(user.userId)}
                              disabled={isLoading || !pwd}
                            >
                              <span className="btn-content">
                                {isLoading ? (
                                  <span className="loading-spinner"></span>
                                ) : (
                                  <>
                                    <span className="btn-icon">✅</span>
                                    Approve
                                  </>
                                )}
                              </span>
                            </button>
                            <button 
                              className="modern-btn-danger compact mobile-btn"
                              onClick={() => reject(user.userId, 'Rejected by admin')}
                              disabled={isLoading}
                            >
                              <span className="btn-content">
                                {isLoading ? (
                                  <span className="loading-spinner"></span>
                                ) : (
                                  <>
                                    <span className="btn-icon">❌</span>
                                    Reject
                                  </>
                                )}
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View */}
                    <table className="modern-table desktop-table">
                      <thead>
                        <tr>
                          <th>🖼️ Photo</th>
                          <th>👤 Name</th>
                          <th>📧 Email</th>
                          <th>🎭 Role</th>
                          <th>📅 Date</th>
                          <th>⚡ Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pending.map((user, index) => (
                          <tr key={user.userId} className="table-row-animation" style={{'--animation-delay': `${index * 0.1}s`}}>
                            <td>
                              {user.faceImage ? (
                                <img src={user.faceImage} alt={user.name} className="face-preview-small" />
                              ) : (
                                <div className="avatar-placeholder-small">{user.name.charAt(0)}</div>
                              )}
                            </td>
                            <td className="user-name">{user.name}</td>
                            <td className="user-email">{user.email}</td>
                            <td>
                              <span className={`modern-badge ${user.role === 'teacher' ? 'primary' : 'secondary'}`}>
                                {user.role === 'teacher' ? '👨‍🏫 Teacher' : '🎓 Student'}
                              </span>
                            </td>
                            <td className="registration-date">
                              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}
                            </td>
                            <td>
                              <div className="action-buttons">
                                <button 
                                  className="modern-btn-success compact"
                                  onClick={() => approve(user.userId)}
                                  disabled={isLoading || !pwd}
                                >
                                  <span className="btn-content">
                                    {isLoading ? (
                                      <span className="loading-spinner"></span>
                                    ) : (
                                      <>
                                        <span className="btn-icon">✅</span>
                                        Approve
                                      </>
                                    )}
                                  </span>
                                </button>
                                <button 
                                  className="modern-btn-danger compact"
                                  onClick={() => reject(user.userId, 'Rejected by admin')}
                                  disabled={isLoading}
                                >
                                  <span className="btn-content">
                                    {isLoading ? (
                                      <span className="loading-spinner"></span>
                                    ) : (
                                      <>
                                        <span className="btn-icon">❌</span>
                                        Reject
                                      </>
                                    )}
                                  </span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'assignments' && <TeacherAssignment />}
          {activeTab === 'timetable' && <TimetableManager />}

          {status && (
            <div className={`modern-alert ${status.includes('successful') ? 'alert-success' : 'alert-error'}`}>
              <div className="alert-content">
                <div className="alert-icon">
                  {status.includes('successful') ? '✅' : '❌'}
                </div>
                <div className="alert-text">{status}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
