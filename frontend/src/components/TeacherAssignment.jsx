import React, { useState, useEffect } from 'react';

const TeacherAssignment = () => {
  const [assignments, setAssignments] = useState({ teachers: [], unassignedClasses: [] });
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchAssignments();
    fetchTimetables();
  }, []);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5002/admin/teacher-assignments');
      const data = await response.json();
      if (data.success) {
        setAssignments(data.assignments);
      }
    } catch (error) {
      console.error('Error fetching assignments:', error);
    }
    setLoading(false);
  };

  const fetchTimetables = async () => {
    try {
      const response = await fetch('http://localhost:5002/admin/timetables');
      const data = await response.json();
      if (data.success) {
        setTimetables(data.timetables);
      }
    } catch (error) {
      console.error('Error fetching timetables:', error);
    }
  };

  const assignTeacher = async () => {
    if (!selectedClass || !selectedTeacher) {
      return;
    }

    try {
      const teacher = assignments.teachers.find(t => t.userId === selectedTeacher);
      const response = await fetch('http://localhost:5002/admin/assign-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timetableId: selectedClass.timetableId,
          teacherId: selectedTeacher,
          teacherName: teacher.name
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowAssignDialog(false);
        setSelectedClass(null);
        setSelectedTeacher('');
        fetchAssignments();
        fetchTimetables();
      } else {
        console.error('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Error assigning teacher:', error);
    }
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const openAssignDialog = (classItem) => {
    setSelectedClass(classItem);
    setShowAssignDialog(true);
    setSelectedTeacher('');
  };

  const filteredTeachers = assignments.teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesFilter = true;
    if (filterStatus === 'assigned') {
      matchesFilter = teacher.assignedClasses > 0;
    } else if (filterStatus === 'unassigned') {
      matchesFilter = teacher.assignedClasses === 0;
    }
    
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="modern-loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading teacher assignments...</p>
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
            <span className="icon-emoji">👨‍🏫</span>
          </div>
          <div className="header-text">
            <h1 className="gradient-text-primary">Teacher Assignment</h1>
            <p className="header-description">Assign teachers to classes and manage teaching schedules</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="modern-btn-secondary"
            onClick={fetchAssignments}
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👨‍🏫</div>
          <div className="stat-content">
            <div className="stat-number">{assignments.teachers?.length || 0}</div>
            <div className="stat-label">Total Teachers</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <div className="stat-number">{assignments.totalClasses || 0}</div>
            <div className="stat-label">Total Classes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <div className="stat-number">{assignments.unassignedClasses?.length || 0}</div>
            <div className="stat-label">Unassigned Classes</div>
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
              placeholder="Search teachers by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="modern-search-input"
            />
          </div>
        </div>
        <div className="filter-container">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="modern-select"
          >
            <option value="all">All Teachers</option>
            <option value="assigned">Assigned Teachers</option>
            <option value="unassigned">Unassigned Teachers</option>
          </select>
        </div>
      </div>

      {/* Teacher Assignment Grid */}
      <div className="assignment-content">
        <div className="teachers-section">
          <h2 className="section-title">Teachers</h2>
          <div className="teachers-grid">
            {filteredTeachers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👨‍🏫</div>
                <h3>No teachers found</h3>
                <p>
                  {searchTerm 
                    ? "No teachers match your search criteria."
                    : "No teachers are available for assignment."
                  }
                </p>
              </div>
            ) : (
              filteredTeachers.map(teacher => (
                <div key={teacher.userId} className="teacher-card">
                  <div className="teacher-header">
                    <div className="teacher-avatar">
                      <div className="teacher-initials">
                        {teacher.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                    </div>
                    <div className="teacher-info">
                      <h3 className="teacher-name">{teacher.name}</h3>
                      <p className="teacher-id">ID: {teacher.userId}</p>
                      <p className="teacher-email">{teacher.email}</p>
                      {teacher.department && (
                        <div className="teacher-department">
                          <span className="department-badge">{teacher.department}</span>
                          {teacher.specialization && (
                            <span className="specialization-text">{teacher.specialization}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="teacher-stats">
                    <div className="stat-item">
                      <span className="stat-value">{teacher.assignedClasses}</span>
                      <span className="stat-label">Assigned Classes</span>
                    </div>
                  </div>
                  <div className="teacher-classes">
                    {teacher.classes && teacher.classes.length > 0 ? (
                      <div className="assigned-classes">
                        <h4>Assigned Classes:</h4>
                        {teacher.classes.map(cls => (
                          <div key={cls.timetableId} className="class-tag">
                            <span className="class-name">{cls.className}</span>
                            <span className="class-time">{formatTime(cls.startTime)} - {formatTime(cls.endTime)}</span>
                            <span className="class-day">{cls.dayOfWeek}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-classes">No classes assigned</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="unassigned-section">
          <h2 className="section-title">Unassigned Classes</h2>
          <div className="unassigned-classes">
            {assignments.unassignedClasses?.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✅</div>
                <h3>All classes assigned!</h3>
                <p>All classes have been assigned to teachers.</p>
              </div>
            ) : (
              assignments.unassignedClasses?.map(classItem => (
                <div key={classItem.timetableId} className="unassigned-class-card">
                  <div className="class-info">
                    <h3 className="class-name">{classItem.className}</h3>
                    <p className="class-subject">{classItem.subject}</p>
                    <div className="class-details">
                      <span className="class-day">{classItem.dayOfWeek}</span>
                      <span className="class-time">
                        {formatTime(classItem.startTime)} - {formatTime(classItem.endTime)}
                      </span>
                      {classItem.room && <span className="class-room">Room: {classItem.room}</span>}
                    </div>
                  </div>
                  <button 
                    className="modern-btn-primary"
                    onClick={() => openAssignDialog(classItem)}
                  >
                    Assign Teacher
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Assignment Dialog */}
      {showAssignDialog && (
        <div className="modern-modal-overlay" onClick={() => setShowAssignDialog(false)}>
          <div className="modern-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Assign Teacher to Class</h2>
              <button 
                className="modal-close"
                onClick={() => setShowAssignDialog(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              {selectedClass && (
                <div className="class-details">
                  <h3>{selectedClass.className}</h3>
                  <p><strong>Subject:</strong> {selectedClass.subject}</p>
                  <p><strong>Schedule:</strong> {selectedClass.dayOfWeek}, {formatTime(selectedClass.startTime)} - {formatTime(selectedClass.endTime)}</p>
                  {selectedClass.room && <p><strong>Room:</strong> {selectedClass.room}</p>}
                </div>
              )}
              <div className="teacher-selection">
                <label className="modern-label">Select Teacher:</label>
                <select
                  value={selectedTeacher}
                  onChange={(e) => setSelectedTeacher(e.target.value)}
                  className="modern-select"
                >
                  <option value="">Choose a teacher...</option>
                  {assignments.teachers.map(teacher => (
                    <option key={teacher.userId} value={teacher.userId}>
                      {teacher.name} - {teacher.department || 'No Department'} ({teacher.assignedClasses} classes)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="modern-btn-secondary"
                onClick={() => setShowAssignDialog(false)}
              >
                Cancel
              </button>
              <button 
                className="modern-btn-primary"
                onClick={assignTeacher}
                disabled={!selectedTeacher}
              >
                Assign Teacher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignment;
