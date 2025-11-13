import React, { useState, useEffect } from 'react';
import RegisterPage from './components/RegisterPage';
import StudentLogin from './components/StudentLogin';
import TeacherDashboard from './components/TeacherDashboard';
import AdminPage from './components/AdminPage';

export default function App(){
  const [role, setRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate loading animation
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const roles = [
    { 
      id: 'student', 
      title: 'Student Portal', 
      description: 'Mark attendance with QR scanning and view schedule',
      icon: '🎓',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      bgColor: 'rgba(102, 126, 234, 0.1)',
      iconBg: 'rgba(102, 126, 234, 0.2)'
    },
    { 
      id: 'teacher', 
      title: 'Teacher Dashboard', 
      description: 'Generate QR codes and manage student attendance',
      icon: '👨‍🏫',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      bgColor: 'rgba(245, 87, 108, 0.1)',
      iconBg: 'rgba(245, 87, 108, 0.2)'
    },
    { 
      id: 'admin', 
      title: 'Admin Panel', 
      description: 'User management and system administration',
      icon: '⚙️',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      bgColor: 'rgba(79, 172, 254, 0.1)',
      iconBg: 'rgba(79, 172, 254, 0.2)'
    },
    { 
      id: 'register', 
      title: 'New Registration', 
      description: 'Face recognition-based user registration',
      icon: '📝',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      bgColor: 'rgba(250, 112, 154, 0.1)',
      iconBg: 'rgba(250, 112, 154, 0.2)'
    }
  ];

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="loading-content">
          <div className="loading-logo">
            <div className="logo-icon">🎯</div>
            <div className="logo-text">Smart Attendance</div>
          </div>
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <div className="loading-text">Initializing system...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Animated Background */}
      <div className="animated-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>

      {/* Welcome Banner - Enhanced */}
      {!role && (
        <div className="welcome-banner modern-welcome">
          <div className="welcome-banner-content">
            <div className="welcome-text">
              <h1 className="welcome-title animate-text">
                Welcome to <span className="gradient-text-primary">Smart Attendance System</span>
              </h1>
              <p className="welcome-subtitle animate-text-delay">
                🚀 Next-generation biometric attendance with AI-powered face recognition
              </p>
              <div className="welcome-features">
                <div className="feature-item">
                  <span className="feature-icon">🔒</span>
                  <span className="feature-text">Secure & Private</span>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">⚡</span>
                  <span className="feature-text">Lightning Fast</span>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">📱</span>
                  <span className="feature-text">Mobile Optimized</span>
                </div>
              </div>
            </div>
            <div className="welcome-visual">
              <div className="floating-card">
                <div className="card-icon">🎯</div>
                <div className="card-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {!role && (
          <div className="role-selection-section modern-selection">
            <div className="section-header">
              <h2 className="section-title">Choose Your Portal</h2>
              <p className="section-subtitle">Select your role to access the appropriate dashboard</p>
            </div>
            
            <div className="role-selection-container">
              <div className="role-grid-modern">
                {roles.map((roleItem, index) => (
                  <div 
                    key={roleItem.id}
                    className="modern-role-card"
                    style={{ 
                      '--delay': `${index * 0.15}s`,
                      '--gradient': roleItem.gradient,
                      '--bg-color': roleItem.bgColor,
                      '--icon-bg': roleItem.iconBg
                    }}
                    onClick={() => setRole(roleItem.id)}
                  >
                    <div className="card-glow"></div>
                    <div className="card-content">
                      <div className="role-icon-container">
                        <div className="role-icon-bg"></div>
                        <span className="role-icon">{roleItem.icon}</span>
                      </div>
                      <h3 className="role-title">{roleItem.title}</h3>
                      <p className="role-description">{roleItem.description}</p>
                      <div className="role-action">
                        <span className="action-text">Access Portal</span>
                        <div className="action-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div className="card-particles">
                      <div className="particle"></div>
                      <div className="particle"></div>
                      <div className="particle"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {role && (
          <div className="component-container modern-container">
            <div className="component-header modern-header">
              <div className="breadcrumb modern-breadcrumb">
                <button 
                  className="breadcrumb-home modern-back-btn" 
                  onClick={() => setRole(null)}
                  title="Back to Home"
                >
                  <div className="btn-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Home</span>
                </button>
                <div className="breadcrumb-separator">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="breadcrumb-current">
                  {roles.find(r => r.id === role)?.title || role}
                </span>
              </div>
            </div>
            
            <div className="component-content modern-content">
              <div className="content-wrapper">
                {role === 'register' && <RegisterPage />}
                {role === 'student' && <StudentLogin />}
                {role === 'teacher' && <TeacherDashboard />}
                {role === 'admin' && <AdminPage />}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Status Indicators */}
      <div className="status-indicators">
        <div className="status-dot status-online"></div>
        <span className="status-text">System Online</span>
      </div>
    </div>
  );
}
