import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function TeacherDashboardEnhanced() {
  const [form, setForm] = useState({ teacherId: '', password: '' });
  const [logged, setLogged] = useState(null);
  const [step, setStep] = useState('login');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [qrData, setQrData] = useState('');
  const [qrExpiry, setQrExpiry] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState(new Set());
  const [attendanceMode, setAttendanceMode] = useState('qr'); // 'qr' or 'manual'
  const [classes, setClasses] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  // Auto-refresh QR code
  useEffect(() => {
    let interval;
    if (qrExpiry) {
      interval = setInterval(() => {
        const now = Date.now();
        if (now >= qrExpiry) {
          setQrData('');
          setQrExpiry(null);
          setStatus('QR code expired. Generate a new one.');
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [qrExpiry]);

  const handleLogin = async () => {
    if (!form.teacherId || !form.password) {
      setStatus('Please enter both Teacher ID and Password');
      return;
    }

    try {
      setIsLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
        userId: form.teacherId,
        password: form.password,
        role: 'teacher'
      });

      if (res.data.success) {
        setLogged(res.data);
        setStatus('Login successful! Loading your classes...');
        await fetchTeacherClasses();
        setStep('dashboard');
      } else {
        setStatus('Login failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('Login error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTeacherClasses = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/teacher/my-classes/${form.teacherId}`);
      if (res.data.success) {
        setClasses(res.data.classes);
      }
    } catch (err) {
      console.error('Failed to fetch classes:', err);
    }
  };

  const generateQR = async (classId) => {
    try {
      setIsLoading(true);
      setStatus('Generating secure QR code...');
      
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/teacher/generate-qr`, {
        teacherId: form.teacherId,
        classId: classId
      });

      if (res.data.success) {
        setQrData(res.data.qrData);
        setQrExpiry(Date.now() + 10 * 60 * 1000); // 10 minutes
        setSelectedClass(classId);
        setStatus('QR code generated! Students can now scan to mark attendance.');
        setStep('qr-active');
        await fetchStudentsForClass(classId);
      } else {
        setStatus('QR generation failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('QR generation error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudentsForClass = async (classId) => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/teacher/students/${classId}`);
      if (res.data.success) {
        setStudents(res.data.students);
        // Pre-select students who already scanned QR
        const presentStudents = res.data.students
          .filter(s => s.attendanceMarked)
          .map(s => s.userId);
        setSelectedStudents(new Set(presentStudents));
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
    }
  };

  const submitManualAttendance = async () => {
    try {
      setIsLoading(true);
      setStatus('Submitting attendance...');

      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/teacher/submit-attendance`, {
        teacherId: form.teacherId,
        classId: selectedClass,
        presentStudents: Array.from(selectedStudents)
      });

      if (res.data.success) {
        setStatus(`Attendance submitted! ${res.data.presentCount} students marked present.`);
        setStep('attendance-success');
      } else {
        setStatus('Attendance submission failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('Attendance submission error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStudentAttendance = (studentId) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId);
    } else {
      newSelected.add(studentId);
    }
    setSelectedStudents(newSelected);
  };

  const resetSession = () => {
    setStep('dashboard');
    setQrData('');
    setQrExpiry(null);
    setSelectedClass(null);
    setStudents([]);
    setSelectedStudents(new Set());
    setStatus('');
  };

  const formatTimeRemaining = () => {
    if (!qrExpiry) return '';
    const remaining = Math.max(0, qrExpiry - Date.now());
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="modern-component-container">
      {/* Animated Background */}
      <div className="floating-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      {/* Modern Header */}
      <div className="modern-header">
        <div className="header-content">
          <div className="header-icon">
            <span className="icon-emoji">👨‍🏫</span>
          </div>
          <h1 className="gradient-text-primary">Teacher Dashboard</h1>
          <p className="header-description">Smart Attendance Management System</p>
        </div>
      </div>

      {step === 'login' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-icon-small">🔐</div>
            <h3 className="card-title-modern">Teacher Authentication</h3>
            <p className="card-subtitle">Access your classroom management dashboard</p>
          </div>

          <div className="modern-card-content">
            <div className="modern-form-group">
              <label className="modern-label">
                <span className="label-icon">👤</span>
                Teacher ID
              </label>
              <div className="input-wrapper">
                <input 
                  className="modern-input"
                  placeholder="Enter your teacher ID"
                  value={form.teacherId}
                  onChange={e => setForm({...form, teacherId: e.target.value})}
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
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                />
                <div className="input-effect"></div>
              </div>
            </div>

            <button 
              className="modern-btn-primary full-width"
              onClick={handleLogin}
              disabled={isLoading}
            >
              <span className="btn-content">
                {isLoading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">🚀</span>
                    Access Dashboard
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      )}

      {step === 'dashboard' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">📚</div>
                <h3 className="card-title-modern">My Classes</h3>
                <p className="card-subtitle">Select a class to manage attendance</p>
              </div>
              <div className="header-actions">
                <button 
                  className="modern-btn-outline compact"
                  onClick={() => setLogged(null) || setStep('login')}
                >
                  <span className="btn-content">
                    <span className="btn-icon">🚪</span>
                    Logout
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="modern-card-content">
            {classes.length === 0 ? (
              <div className="modern-empty-state">
                <div className="empty-state-animation">
                  <div className="empty-icon">📚</div>
                  <div className="sparkle sparkle-1">✨</div>
                  <div className="sparkle sparkle-2">✨</div>
                </div>
                <h3 className="empty-title">No Classes Assigned</h3>
                <p className="empty-description">Contact admin to assign classes to your account.</p>
              </div>
            ) : (
              <div className="classes-grid">
                {classes.map((cls, index) => (
                  <div 
                    key={cls.timetableId} 
                    className="class-card modern-class-card"
                    style={{'--animation-delay': `${index * 0.1}s`}}
                  >
                    <div className="class-card-header">
                      <div className="class-info">
                        <h4 className="class-name">{cls.className}</h4>
                        <p className="class-subject">{cls.subject}</p>
                        <div className="class-schedule">
                          <span className="schedule-item">
                            <span className="schedule-icon">📅</span>
                            {cls.dayOfWeek}
                          </span>
                          <span className="schedule-item">
                            <span className="schedule-icon">⏰</span>
                            {cls.startTime} - {cls.endTime}
                          </span>
                          {cls.room && (
                            <span className="schedule-item">
                              <span className="schedule-icon">🏫</span>
                              {cls.room}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="class-actions">
                      <button 
                        className="modern-btn-primary compact"
                        onClick={() => generateQR(cls.classId)}
                        disabled={isLoading}
                      >
                        <span className="btn-content">
                          <span className="btn-icon">📱</span>
                          Generate QR
                        </span>
                      </button>
                      
                      <button 
                        className="modern-btn-secondary compact"
                        onClick={() => {
                          setSelectedClass(cls.classId);
                          setAttendanceMode('manual');
                          fetchStudentsForClass(cls.classId);
                          setStep('manual-attendance');
                        }}
                      >
                        <span className="btn-content">
                          <span className="btn-icon">✋</span>
                          Manual
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'qr-active' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">📱</div>
                <h3 className="card-title-modern">Active QR Session</h3>
                <p className="card-subtitle">Students scan this code to mark attendance</p>
              </div>
              <div className="qr-timer">
                <span className="timer-icon">⏱️</span>
                <span className="timer-text">{formatTimeRemaining()}</span>
              </div>
            </div>
          </div>

          <div className="modern-card-content">
            <div className="qr-display-container">
              <div className="qr-code-frame">
                <img 
                  src={qrData} 
                  alt="Attendance QR Code" 
                  className="qr-code-image"
                />
                <div className="qr-glow"></div>
              </div>
              
              <div className="qr-instructions">
                <div className="instruction-item">
                  <span className="instruction-icon">📱</span>
                  <span className="instruction-text">Students use their mobile cameras to scan</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">🔄</span>
                  <span className="instruction-text">QR code refreshes every 10 minutes</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">✅</span>
                  <span className="instruction-text">Attendance is automatically recorded</span>
                </div>
              </div>
            </div>

            <div className="attendance-live-view">
              <h4 className="live-view-title">
                <span className="pulse-dot"></span>
                Live Attendance ({selectedStudents.size} present)
              </h4>
              
              <div className="students-live-list">
                {students.map(student => (
                  <div 
                    key={student.userId}
                    className={`student-live-item ${student.attendanceMarked ? 'present' : 'absent'}`}
                  >
                    <div className="student-info">
                      <span className="student-name">{student.name}</span>
                      <span className="student-id">ID: {student.userId}</span>
                    </div>
                    <div className="attendance-status">
                      {student.attendanceMarked ? (
                        <span className="status-badge present">✅ Present</span>
                      ) : (
                        <span className="status-badge absent">⏳ Waiting</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="session-actions">
              <button 
                className="modern-btn-success wide"
                onClick={() => {
                  setAttendanceMode('manual');
                  setStep('manual-attendance');
                }}
              >
                <span className="btn-content">
                  <span className="btn-icon">✋</span>
                  Switch to Manual Mode
                </span>
              </button>
              
              <button 
                className="modern-btn-outline wide"
                onClick={resetSession}
              >
                <span className="btn-content">
                  <span className="btn-icon">🔄</span>
                  End Session
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'manual-attendance' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">✋</div>
                <h3 className="card-title-modern">Manual Attendance</h3>
                <p className="card-subtitle">Select students who are present</p>
              </div>
              <div className="attendance-counter">
                <span className="counter-number">{selectedStudents.size}</span>
                <span className="counter-text">/ {students.length} present</span>
              </div>
            </div>
          </div>

          <div className="modern-card-content">
            <div className="attendance-controls">
              <div className="control-actions">
                <button 
                  className="control-btn"
                  onClick={() => setSelectedStudents(new Set(students.map(s => s.userId)))}
                >
                  <span className="btn-icon">✅</span>
                  Select All
                </button>
                
                <button 
                  className="control-btn"
                  onClick={() => setSelectedStudents(new Set())}
                >
                  <span className="btn-icon">❌</span>
                  Clear All
                </button>
              </div>
            </div>

            <div className="students-attendance-list">
              {students.map((student, index) => (
                <div 
                  key={student.userId}
                  className={`student-attendance-item ${selectedStudents.has(student.userId) ? 'selected' : ''}`}
                  style={{'--animation-delay': `${index * 0.05}s`}}
                  onClick={() => toggleStudentAttendance(student.userId)}
                >
                  <div className="student-details">
                    <div className="student-avatar">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="student-info">
                      <h5 className="student-name">{student.name}</h5>
                      <p className="student-id">ID: {student.userId}</p>
                      <p className="student-email">{student.email}</p>
                    </div>
                  </div>
                  
                  <div className="attendance-checkbox">
                    <div className={`checkbox ${selectedStudents.has(student.userId) ? 'checked' : ''}`}>
                      {selectedStudents.has(student.userId) && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="attendance-submission">
              <button 
                className="modern-btn-success full-width large"
                onClick={submitManualAttendance}
                disabled={isLoading || selectedStudents.size === 0}
              >
                <span className="btn-content">
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">💾</span>
                      Submit Attendance ({selectedStudents.size} students)
                    </>
                  )}
                </span>
              </button>
              
              <button 
                className="modern-btn-outline full-width"
                onClick={resetSession}
              >
                <span className="btn-content">
                  <span className="btn-icon">↩️</span>
                  Back to Dashboard
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'attendance-success' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-content">
            <div className="success-animation">
              <div className="success-icon">✅</div>
              <div className="success-rings">
                <div className="ring ring-1"></div>
                <div className="ring ring-2"></div>
                <div className="ring ring-3"></div>
              </div>
            </div>
            
            <h3 className="success-title">Attendance Submitted Successfully!</h3>
            <p className="success-message">
              {selectedStudents.size} students have been marked present.
            </p>
            
            <div className="success-actions">
              <button 
                className="modern-btn-primary wide"
                onClick={resetSession}
              >
                <span className="btn-content">
                  <span className="btn-icon">📚</span>
                  Return to Classes
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Display */}
      {status && (
        <div className={`modern-alert ${status.includes('success') ? 'alert-success' : status.includes('error') || status.includes('failed') ? 'alert-error' : 'alert-info'}`}>
          <div className="alert-content">
            <div className="alert-icon">
              {status.includes('success') ? '✅' : status.includes('error') || status.includes('failed') ? '❌' : 'ℹ️'}
            </div>
            <div className="alert-text">{status}</div>
          </div>
        </div>
      )}
    </div>
  );
}
