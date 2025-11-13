import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import QRCode from 'qrcode';

export default function TeacherDashboard({ userId, onLogout }) {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [presentStudents, setPresentStudents] = useState(new Set());
  const [qrCode, setQrCode] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('classes');
  const [attendanceView, setAttendanceView] = useState('qr'); // 'qr' or 'manual'

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5002';

  useEffect(() => {
    fetchTodayClasses();
  }, []);

  const fetchTodayClasses = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/teacher/classes/${userId}`);
      if (response.data.success) {
        setClasses(response.data.classes);
        setStatus(`Found ${response.data.classes.length} classes for today`);
      } else {
        setStatus('Failed to fetch classes');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudents = async (classId) => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/teacher/students/${classId}`);
      if (response.data.success) {
        setStudents(response.data.students);
        // Initialize with already present students
        const alreadyPresent = new Set(
          response.data.students
            .filter(student => student.attendanceMarked)
            .map(student => student.userId)
        );
        setPresentStudents(alreadyPresent);
        setStatus(`Loaded ${response.data.students.length} students`);
      } else {
        setStatus('Failed to fetch students');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateQR = async (classId) => {
    try {
      setIsLoading(true);
      setStatus('Generating QR code...');
      
      const response = await axios.post(`${API_BASE_URL}/teacher/generate-qr`, {
        teacherId: userId,
        classId: classId
      });
      
      if (response.data.success) {
        setQrCode(response.data.qrData);
        setSessionId(response.data.sessionId);
        setStatus('QR code generated! Valid for 10 minutes');
      } else {
        setStatus('Failed to generate QR code');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStudentAttendance = (studentId) => {
    const newPresentStudents = new Set(presentStudents);
    if (newPresentStudents.has(studentId)) {
      newPresentStudents.delete(studentId);
    } else {
      newPresentStudents.add(studentId);
    }
    setPresentStudents(newPresentStudents);
  };

  const submitManualAttendance = async () => {
    if (!selectedClass) {
      setStatus('Please select a class first');
      return;
    }

    try {
      setIsLoading(true);
      setStatus('Submitting attendance...');
      
      const response = await axios.post(`${API_BASE_URL}/teacher/submit-attendance`, {
        teacherId: userId,
        classId: selectedClass.classId,
        presentStudents: Array.from(presentStudents),
        sessionId: sessionId || undefined
      });
      
      if (response.data.success) {
        setStatus(`Attendance submitted for ${response.data.presentCount} students`);
        fetchStudents(selectedClass.classId); // Refresh to show updated status
      } else {
        setStatus('Failed to submit attendance');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem);
    setActiveTab('attendance');
    fetchStudents(classItem.classId);
    setQrCode('');
    setSessionId('');
  };

  const presentCount = presentStudents.size;
  const totalCount = students.length;

  return (
    <div className="modern-component-container">
      {/* Floating background elements */}
      <div className="floating-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      {/* Modern header */}
      <div className="modern-header">
        <div className="header-content">
          <div className="header-icon">
            <span className="icon-emoji">👨‍🏫</span>
          </div>
          <h1 className="gradient-text-primary">Teacher Dashboard</h1>
          <p className="header-description">Manage classes and attendance</p>
          <button className="modern-btn-outline compact" onClick={onLogout}>
            <span className="btn-content">
              <span className="btn-icon">🚪</span>
              Logout
            </span>
          </button>
        </div>
      </div>

      {/* Modern Tab Navigation */}
      <div className="modern-admin-tabs">
        <button 
          className={`modern-admin-tab ${activeTab === 'classes' ? 'active' : ''}`}
          onClick={() => setActiveTab('classes')}
        >
          <span className="tab-icon">📚</span>
          <span className="tab-label">My Classes</span>
        </button>
        <button 
          className={`modern-admin-tab ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
          disabled={!selectedClass}
        >
          <span className="tab-icon">✅</span>
          <span className="tab-label">Attendance</span>
        </button>
      </div>

      {/* Classes Tab */}
      {activeTab === 'classes' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">📚</div>
                <h3 className="card-title-modern">Today's Classes</h3>
                <p className="card-subtitle">Your teaching schedule for today</p>
              </div>
              <div className="header-actions">
                <button 
                  className="modern-btn-outline compact"
                  onClick={fetchTodayClasses}
                  disabled={isLoading}
                >
                  <span className="btn-content">
                    <span className="btn-icon">🔄</span>
                    Refresh
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="modern-card-content">
            {classes.length === 0 ? (
              <div className="modern-empty-state">
                <div className="empty-state-animation">
                  <div className="empty-icon">📅</div>
                  <div className="sparkle sparkle-1">✨</div>
                  <div className="sparkle sparkle-2">✨</div>
                </div>
                <h3 className="empty-title">No Classes Today</h3>
                <p className="empty-description">You don't have any classes scheduled for today.</p>
              </div>
            ) : (
              <div className="classes-grid">
                {classes.map((classItem, index) => (
                  <div 
                    key={classItem.timetableId} 
                    className="class-card"
                    style={{'--animation-delay': `${index * 0.1}s`}}
                    onClick={() => handleClassSelect(classItem)}
                  >
                    <div className="class-card-header">
                      <div className="class-info">
                        <h4 className="class-name">{classItem.className}</h4>
                        <p className="class-subject">{classItem.subject}</p>
                      </div>
                      <div className={`class-status ${classItem.canTakeAttendance ? 'active' : classItem.isCompleted ? 'completed' : 'upcoming'}`}>
                        {classItem.canTakeAttendance ? '🟢 Active' : classItem.isCompleted ? '✅ Completed' : '⏰ Upcoming'}
                      </div>
                    </div>
                    
                    <div className="class-details">
                      <div className="detail-item">
                        <span className="detail-icon">⏰</span>
                        <span className="detail-text">{classItem.startTime} - {classItem.endTime}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-icon">🏫</span>
                        <span className="detail-text">{classItem.room || 'Room TBA'}</span>
                      </div>
                    </div>

                    <div className="class-actions">
                      <button className="class-action-btn">
                        <span className="btn-icon">📋</span>
                        Take Attendance
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {activeTab === 'attendance' && selectedClass && (
        <>
          {/* Mobile Attendance Summary */}
          <div className="attendance-summary-mobile">
            <h3 className="summary-title">{selectedClass.className}</h3>
            <p className="summary-subtitle">{selectedClass.subject}</p>
            <div className="attendance-stats">
              <div className="stat-item">
                <div className="stat-number">{presentCount}</div>
                <div className="stat-label">Present</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{totalCount - presentCount}</div>
                <div className="stat-label">Absent</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{totalCount}</div>
                <div className="stat-label">Total</div>
              </div>
            </div>
          </div>

          <div className="modern-card slideInUp">
            <div className="card-glow"></div>
            <div className="modern-card-header">
              <div className="header-content-flex">
                <div className="header-text">
                  <div className="header-icon-small">✅</div>
                  <h3 className="card-title-modern">Attendance Management</h3>
                  <p className="card-subtitle">{selectedClass.className} - {selectedClass.subject}</p>
                </div>
                <div className="header-actions">
                  <div className="attendance-toggle">
                    <button 
                      className={`toggle-btn ${attendanceView === 'qr' ? 'active' : ''}`}
                      onClick={() => setAttendanceView('qr')}
                    >
                      📱 QR Code
                    </button>
                    <button 
                      className={`toggle-btn ${attendanceView === 'manual' ? 'active' : ''}`}
                      onClick={() => setAttendanceView('manual')}
                    >
                      ✋ Manual
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="modern-card-content">
              {attendanceView === 'qr' ? (
                <div className="qr-attendance-section">
                  {!qrCode ? (
                    <div className="qr-generator">
                      <div className="qr-instructions">
                        <h4>Generate QR Code for Students</h4>
                        <p>Students will scan this code to mark their attendance</p>
                      </div>
                      <button 
                        className="modern-btn-primary"
                        onClick={() => generateQR(selectedClass.classId)}
                        disabled={isLoading}
                      >
                        <span className="btn-content">
                          {isLoading ? (
                            <>
                              <span className="loading-spinner"></span>
                              Generating...
                            </>
                          ) : (
                            <>
                              <span className="btn-icon">📱</span>
                              Generate QR Code
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="qr-display">
                      <div className="qr-code-container">
                        <img src={qrCode} alt="Attendance QR Code" className="qr-code-image" />
                        <div className="qr-info">
                          <h4>Attendance QR Code</h4>
                          <p>Show this to students to scan</p>
                          <p className="qr-timer">Valid for 10 minutes</p>
                        </div>
                      </div>
                      <div className="qr-actions">
                        <button 
                          className="modern-btn-outline"
                          onClick={() => generateQR(selectedClass.classId)}
                          disabled={isLoading}
                        >
                          <span className="btn-content">
                            <span className="btn-icon">🔄</span>
                            Regenerate
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="manual-attendance-section">
                  {/* Desktop Table View */}
                  <div className="student-list-desktop">
                    <div className="modern-table-container">
                      <table className="modern-table">
                        <thead>
                          <tr>
                            <th>👤 Student</th>
                            <th>📧 Email</th>
                            <th>🆔 ID</th>
                            <th>✅ Present</th>
                          </tr>
                        </thead>
                        <tbody>
                          {students.map((student, index) => (
                            <tr key={student.userId} className="table-row-animation" style={{'--animation-delay': `${index * 0.05}s`}}>
                              <td className="student-name">{student.name}</td>
                              <td className="student-email">{student.email}</td>
                              <td className="student-id">{student.userId}</td>
                              <td>
                                <div className="attendance-checkbox">
                                  <input
                                    type="checkbox"
                                    checked={presentStudents.has(student.userId)}
                                    onChange={() => toggleStudentAttendance(student.userId)}
                                  />
                                  <div className="checkbox-custom"></div>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mobile Cards View */}
                  <div className="student-list-mobile">
                    {students.map((student, index) => (
                      <div key={student.userId} className="student-card" style={{'--animation-delay': `${index * 0.05}s`}}>
                        <div className="student-info">
                          <div className="student-avatar">
                            {student.name.charAt(0)}
                          </div>
                          <div className="student-details">
                            <h4>{student.name}</h4>
                            <p>{student.email}</p>
                            <span className="student-id-badge">{student.userId}</span>
                          </div>
                        </div>
                        <div className="attendance-checkbox">
                          <input
                            type="checkbox"
                            checked={presentStudents.has(student.userId)}
                            onChange={() => toggleStudentAttendance(student.userId)}
                          />
                          <div className="checkbox-custom"></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="attendance-summary">
                    <div className="summary-stats">
                      <div className="stat-box">
                        <span className="stat-label">Present</span>
                        <span className="stat-value">{presentCount}</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-label">Absent</span>
                        <span className="stat-value">{totalCount - presentCount}</span>
                      </div>
                      <div className="stat-box">
                        <span className="stat-label">Total</span>
                        <span className="stat-value">{totalCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Sticky Submit Button */}
          {attendanceView === 'manual' && (
            <div className="submit-attendance-mobile">
              <button 
                className="modern-btn-success full-width"
                onClick={submitManualAttendance}
                disabled={isLoading || presentStudents.size === 0}
              >
                <span className="btn-content">
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">📝</span>
                      Submit Attendance ({presentCount} students)
                    </>
                  )}
                </span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Status Messages */}
      {status && (
        <div className={`modern-alert ${status.includes('success') || status.includes('generated') || status.includes('submitted') ? 'alert-success' : 'alert-info'}`}>
          <div className="alert-content">
            <div className="alert-icon">
              {status.includes('success') || status.includes('generated') || status.includes('submitted') ? '✅' : 'ℹ️'}
            </div>
            <div className="alert-text">{status}</div>
          </div>
        </div>
      )}
    </div>
  );
}
