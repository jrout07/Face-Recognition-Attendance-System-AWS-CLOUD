import React, { useState, useEffect } from 'react';

const TimetableManager = () => {
  const [timetables, setTimetables] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTimetable, setEditingTimetable] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDay, setSelectedDay] = useState('all');
  const [formData, setFormData] = useState({
    classId: '',
    className: '',
    teacherId: '',
    teacherName: '',
    dayOfWeek: '',
    startTime: '',
    endTime: '',
    subject: '',
    room: ''
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchTimetables();
    fetchTeachers();
  }, []);

  const fetchTimetables = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5002/admin/timetables');
      const data = await response.json();
      if (data.success) {
        setTimetables(data.timetables);
      }
    } catch (error) {
      console.error('Error fetching timetables:', error);
    }
    setLoading(false);
  };

  const fetchTeachers = async () => {
    try {
      const response = await fetch('http://localhost:5002/admin/users');
      const data = await response.json();
      if (data.success) {
        setTeachers(data.users.teachers);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5002/admin/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        resetForm();
        setShowForm(false);
        fetchTimetables();
      } else {
        console.error('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Error creating timetable:', error);
    }
    setLoading(false);
  };

  const handleDelete = async (timetableId) => {
    if (!confirm('Are you sure you want to delete this timetable entry?')) return;

    try {
      const response = await fetch(`http://localhost:5002/admin/timetable/${timetableId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        fetchTimetables();
      } else {
        console.error('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting timetable:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      classId: '',
      className: '',
      teacherId: '',
      teacherName: '',
      dayOfWeek: '',
      startTime: '',
      endTime: '',
      subject: '',
      room: ''
    });
    setEditingTimetable(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (timetable) => {
    setFormData({
      classId: timetable.classId,
      className: timetable.className,
      teacherId: timetable.teacherId || '',
      teacherName: timetable.teacherName || '',
      dayOfWeek: timetable.dayOfWeek,
      startTime: timetable.startTime,
      endTime: timetable.endTime,
      subject: timetable.subject,
      room: timetable.room || ''
    });
    setEditingTimetable(timetable);
    setShowForm(true);
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const filteredTimetables = timetables.filter(timetable => {
    const matchesSearch = timetable.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         timetable.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (timetable.teacherName && timetable.teacherName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDay = selectedDay === 'all' || timetable.dayOfWeek === selectedDay;
    
    return matchesSearch && matchesDay;
  });

  const groupTimetablesByDay = () => {
    const grouped = {};
    daysOfWeek.forEach(day => {
      grouped[day] = filteredTimetables
        .filter(t => t.dayOfWeek === day)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return grouped;
  };

  if (loading && timetables.length === 0) {
    return (
      <div className="modern-loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading timetables...</p>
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
            <span className="icon-emoji">📅</span>
          </div>
          <div className="header-text">
            <h1 className="gradient-text-primary">Timetable Management</h1>
            <p className="header-description">Create and manage class schedules</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="modern-btn-primary"
            onClick={openAddForm}
          >
            ➕ Add Schedule
          </button>
          <button 
            className="modern-btn-secondary"
            onClick={fetchTimetables}
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <div className="stat-number">{timetables.length}</div>
            <div className="stat-label">Total Classes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍🏫</div>
          <div className="stat-content">
            <div className="stat-number">{new Set(timetables.map(t => t.teacherId).filter(Boolean)).size}</div>
            <div className="stat-label">Assigned Teachers</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📍</div>
          <div className="stat-content">
            <div className="stat-number">{new Set(timetables.map(t => t.room).filter(Boolean)).size}</div>
            <div className="stat-label">Rooms Used</div>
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
              placeholder="Search by class name, subject, or teacher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="modern-search-input"
            />
          </div>
        </div>
        <div className="filter-container">
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="modern-select"
          >
            <option value="all">All Days</option>
            {daysOfWeek.map(day => (
              <option key={day} value={day}>{day}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Timetable Grid */}
      <div className="timetable-grid">
        {Object.entries(groupTimetablesByDay()).map(([day, dayTimetables]) => (
          <div key={day} className="day-column">
            <div className="day-header">
              <h3 className="day-title">{day}</h3>
              <span className="day-count">{dayTimetables.length} classes</span>
            </div>
            <div className="day-classes">
              {dayTimetables.length === 0 ? (
                <div className="empty-day">
                  <p>No classes scheduled</p>
                </div>
              ) : (
                dayTimetables.map(timetable => (
                  <div key={timetable.timetableId} className="timetable-card">
                    <div className="timetable-header">
                      <h4 className="class-name">{timetable.className}</h4>
                      <div className="timetable-actions">
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => openEditForm(timetable)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(timetable.timetableId)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="timetable-content">
                      <p className="subject">{timetable.subject}</p>
                      <div className="time-info">
                        <span className="time">{formatTime(timetable.startTime)} - {formatTime(timetable.endTime)}</span>
                      </div>
                      {timetable.room && (
                        <p className="room">Room: {timetable.room}</p>
                      )}
                      <div className="teacher-info">
                        {timetable.teacherName ? (
                          <span className="assigned-teacher">👨‍🏫 {timetable.teacherName}</span>
                        ) : (
                          <span className="unassigned-teacher">⚠️ No teacher assigned</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modern-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modern-modal large-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTimetable ? 'Edit' : 'Add'} Timetable Entry</h2>
              <button 
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="modern-label">Class ID *</label>
                    <input
                      type="text"
                      required
                      value={formData.classId}
                      onChange={(e) => setFormData({...formData, classId: e.target.value})}
                      className="modern-input"
                      placeholder="e.g., CS101"
                    />
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Class Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.className}
                      onChange={(e) => setFormData({...formData, className: e.target.value})}
                      className="modern-input"
                      placeholder="e.g., Computer Science Fundamentals"
                    />
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Subject *</label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      className="modern-input"
                      placeholder="e.g., Introduction to Programming"
                    />
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Day of Week *</label>
                    <select
                      required
                      value={formData.dayOfWeek}
                      onChange={(e) => setFormData({...formData, dayOfWeek: e.target.value})}
                      className="modern-select"
                    >
                      <option value="">Select Day</option>
                      {daysOfWeek.map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Start Time *</label>
                    <input
                      type="time"
                      required
                      value={formData.startTime}
                      onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                      className="modern-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="modern-label">End Time *</label>
                    <input
                      type="time"
                      required
                      value={formData.endTime}
                      onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                      className="modern-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Teacher</label>
                    <select
                      value={formData.teacherId}
                      onChange={(e) => {
                        const selectedTeacher = teachers.find(t => t.userId === e.target.value);
                        setFormData({
                          ...formData, 
                          teacherId: e.target.value,
                          teacherName: selectedTeacher ? selectedTeacher.name : ''
                        });
                      }}
                      className="modern-select"
                    >
                      <option value="">No teacher assigned</option>
                      {teachers.map(teacher => (
                        <option key={teacher.userId} value={teacher.userId}>
                          {teacher.name} - {teacher.department || 'No Department'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="modern-label">Room</label>
                    <input
                      type="text"
                      value={formData.room}
                      onChange={(e) => setFormData({...formData, room: e.target.value})}
                      className="modern-input"
                      placeholder="e.g., Room 101"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button"
                  className="modern-btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="modern-btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : (editingTimetable ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetableManager;
