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
    <div>
      {!isAuthenticated ? (
        <div className="card fade-in">
          <div className="card-header">
            <div>
              <h3 className="card-title">🔐 Admin Authentication</h3>
              <p className="card-subtitle">Enter your admin credentials to access the panel</p>
            </div>
          </div>
          
          <div className="status-message status-info mb-4">
            <strong>Default Credentials:</strong><br />
            Username: admin | Password: admin123
          </div>
          
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              className="form-input"
              placeholder="Enter admin username" 
              value={adminCreds.username}
              onChange={e => setAdminCreds({...adminCreds, username: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              className="form-input"
              placeholder="Enter admin password" 
              type="password" 
              value={adminCreds.password}
              onChange={e => setAdminCreds({...adminCreds, password: e.target.value})}
            />
          </div>
          
          <button 
            className="btn btn-primary btn-lg"
            onClick={authenticateAdmin}
            disabled={!adminCreds.username || !adminCreds.password}
          >
            {isLoading ? <div className="loading"></div> : 'Sign In'}
          </button>
          
          {status && (
            <div className={`status-message ${status.includes('successful') ? 'status-success' : 'status-error'} mt-4`}>
              {status}
            </div>
          )}
        </div>
      ) : (
        <div className="fade-in">
          {/* Admin Navigation */}
          <div className="admin-tabs">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'registrations' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">📋 Pending Registrations</h3>
                  <p className="card-subtitle">Review and approve new user registrations</p>
                </div>
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={logout}
                >
                  Logout
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Default Password for New Users</label>
                <input 
                  className="form-input"
                  placeholder="Default password" 
                  value={pwd}
                  onChange={e => setPwd(e.target.value)}
                />
              </div>

              {pending.length === 0 ? (
                <div className="status-message status-info">
                  <strong>No pending registrations</strong><br />
                  All user registration requests have been processed.
                </div>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Registration Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pending.map(user => (
                        <tr key={user.userId}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'teacher' ? 'badge-primary' : 'badge-secondary'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button 
                              className="btn btn-success btn-sm"
                              onClick={() => approve(user.userId)}
                              disabled={isLoading}
                            >
                              {isLoading ? <div className="loading"></div> : 'Approve'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'assignments' && <TeacherAssignment />}
          {activeTab === 'timetable' && <TimetableManager />}

          {status && (
            <div className={`status-message ${status.includes('successful') ? 'status-success' : 'status-error'} mt-4`}>
              {status}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
