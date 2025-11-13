import React, { useState, useEffect } from 'react';

const UserManagement = () => {
  const [users, setUsers] = useState({ students: [], teachers: [] });
  const [loading, setLoading] = useState(false);
  const [activeUserTab, setActiveUserTab] = useState('students');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5002/admin/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
    setLoading(false);
  };

  const removeUser = async (userId, userName) => {
    if (!confirm(`Are you sure you want to remove ${userName}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5002/admin/user/${userId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        fetchUsers(); // Refresh the list
      } else {
        console.error('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Error removing user:', error);
    }
  };

  const filteredUsers = (userType) => {
    const userList = users[userType] || [];
    return userList.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  };

  const formatUserId = (userId) => {
    return userId.length > 15 ? userId.slice(0, 15) + '...' : userId;
  };

  const UserCard = ({ user, userType }) => (
    <div className="modern-user-card">
      <div className="user-card-header">
        <div className="user-avatar">
          <div className="user-initials">
            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div className="user-role-badge">
            {userType === 'students' ? '🎓' : '👨‍🏫'}
          </div>
        </div>
        <div className="user-details">
          <div className="user-name">{user.name}</div>
          <div className="user-meta">
            <span className="user-id">ID: {formatUserId(user.userId)}</span>
            <span className="user-email">{user.email}</span>
          </div>
          {user.department && (
            <div className="user-department">
              <span className="department-badge">{user.department}</span>
              {user.specialization && (
                <span className="specialization-text">{user.specialization}</span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="user-card-footer">
        <div className="user-status">
          <span className="status-badge status-approved">✅ Approved</span>
          <span className="user-created">
            Joined: {new Date(user.createdAt || Date.now()).toLocaleDateString()}
          </span>
        </div>
        <div className="user-actions">
          <button 
            className="modern-btn-danger btn-sm"
            onClick={() => removeUser(user.userId, user.name)}
            title="Remove user"
          >
            🗑️ Remove
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="modern-loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="modern-admin-container">
      {/* Floating background elements */}
      <div className="floating-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
      </div>

      {/* Modern Header */}
      <div className="modern-admin-header">
        <div className="header-content">
          <div className="header-icon">
            <span className="icon-emoji">👥</span>
          </div>
          <div className="header-text">
            <h1 className="gradient-text-primary">User Management</h1>
            <p className="header-description">Manage registered students and teachers</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="modern-btn-secondary"
            onClick={fetchUsers}
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎓</div>
          <div className="stat-content">
            <div className="stat-number">{users.students?.length || 0}</div>
            <div className="stat-label">Students</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍🏫</div>
          <div className="stat-content">
            <div className="stat-number">{users.teachers?.length || 0}</div>
            <div className="stat-label">Teachers</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-number">{(users.students?.length || 0) + (users.teachers?.length || 0)}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="modern-controls">
        <div className="search-container">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search users by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="modern-search-input"
            />
          </div>
        </div>
      </div>

      {/* User Tabs */}
      <div className="modern-tabs">
        <button 
          className={`tab-button ${activeUserTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveUserTab('students')}
        >
          <span className="tab-icon">🎓</span>
          Students ({users.students?.length || 0})
        </button>
        <button 
          className={`tab-button ${activeUserTab === 'teachers' ? 'active' : ''}`}
          onClick={() => setActiveUserTab('teachers')}
        >
          <span className="tab-icon">👨‍🏫</span>
          Teachers ({users.teachers?.length || 0})
        </button>
      </div>

      {/* User Grid */}
      <div className="modern-user-grid">
        {filteredUsers(activeUserTab).length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {activeUserTab === 'students' ? '🎓' : '👨‍🏫'}
            </div>
            <h3>No {activeUserTab} found</h3>
            <p>
              {searchTerm 
                ? `No ${activeUserTab} match your search criteria.`
                : `No ${activeUserTab} are registered yet.`
              }
            </p>
          </div>
        ) : (
          filteredUsers(activeUserTab).map(user => (
            <UserCard key={user.userId} user={user} userType={activeUserTab} />
          ))
        )}
      </div>
    </div>
  );
};

export default UserManagement;
