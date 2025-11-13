import React, { useState, useEffect } from 'react';

const StudentSchedule = ({ userId }) => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [today, setToday] = useState('');

  useEffect(() => {
    if (userId) {
      fetchTodaysClasses();
    }
  }, [userId]);

  const fetchTodaysClasses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5002/student/classes/${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setClasses(data.classes);
        setToday(data.today);
      } else {
        console.error('Error fetching classes:', data.error);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
    setLoading(false);
  };

  const getCurrentTimeStatus = (startTime, endTime) => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    
    if (currentTime < startTime) {
      return { status: 'upcoming', text: 'Upcoming' };
    } else if (currentTime >= startTime && currentTime <= endTime) {
      return { status: 'ongoing', text: 'Ongoing' };
    } else {
      return { status: 'completed', text: 'Completed' };
    }
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (loading) {
    return (
      <div className="modern-loading-state">
        <div className="loading-spinner-large"></div>
        <p className="loading-text">Loading your schedule...</p>
      </div>
    );
  }

  return (
    <div className="modern-schedule-container">
      <div className="modern-schedule-header">
        <div className="header-content">
          <div className="header-icon">
            <span className="icon-emoji">📅</span>
          </div>
          <div className="header-text">
            <h2 className="schedule-title">Your Classes Today</h2>
            <p className="schedule-subtitle">
              {today} • {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
        <button 
          className="modern-btn-secondary compact"
          onClick={fetchTodaysClasses}
        >
          <span className="btn-content">
            <span className="btn-icon">🔄</span>
            Refresh
          </span>
        </button>
      </div>

      {classes.length === 0 ? (
        <div className="modern-card">
          <div className="modern-card-content">
            <div className="modern-empty-state">
              <div className="empty-state-animation">
                <div className="empty-icon">🎉</div>
                <div className="sparkle sparkle-1">✨</div>
                <div className="sparkle sparkle-2">✨</div>
                <div className="sparkle sparkle-3">✨</div>
              </div>
              <h3 className="empty-title">No Classes Today!</h3>
              <p className="empty-description">Enjoy your free day or catch up on assignments.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="modern-card">
          <div className="modern-card-header">
            <div className="header-icon-small">🕐</div>
            <h3 className="card-title-modern">Today's Schedule</h3>
            <p className="card-subtitle">Your classes for today</p>
          </div>
          
          <div className="modern-card-content">
            <div className="modern-timeline">
              {classes.map((classItem, index) => {
                const timeStatus = getCurrentTimeStatus(classItem.startTime, classItem.endTime);
                
                return (
                  <div 
                    key={classItem.timetableId} 
                    className={`modern-timeline-item ${timeStatus.status}`}
                  >
                    <div className="timeline-marker-modern">
                      <div className={`timeline-dot-modern ${timeStatus.status}`}>
                        {timeStatus.status === 'ongoing' ? '🔴' : 
                         timeStatus.status === 'upcoming' ? '🟡' : '🟢'}
                      </div>
                      {index < classes.length - 1 && <div className="timeline-line-modern"></div>}
                    </div>
                    
                    <div className="timeline-content-modern">
                      <div className="class-status-modern">
                        <span className={`modern-status-badge ${timeStatus.status}`}>
                          {timeStatus.status === 'ongoing' ? '🔴 Live Now' :
                           timeStatus.status === 'upcoming' ? '🟡 Upcoming' : '🟢 Completed'}
                        </span>
                      </div>
                      
                      <div className="class-time-modern">
                        <span className="time-range">
                          {formatTime(classItem.startTime)} - {formatTime(classItem.endTime)}
                        </span>
                      </div>
                      
                      <div className="class-info-modern">
                        <h4 className="class-name-modern">{classItem.className}</h4>
                        <div className="class-details-grid">
                          <div className="detail-item-modern">
                            <span className="detail-icon">📚</span>
                            <span className="detail-label">Subject:</span>
                            <span className="detail-value">{classItem.subject}</span>
                          </div>
                          <div className="detail-item-modern">
                            <span className="detail-icon">👨‍🏫</span>
                            <span className="detail-label">Teacher:</span>
                            <span className="detail-value">{classItem.teacherName}</span>
                          </div>
                          {classItem.room && (
                            <div className="detail-item-modern">
                              <span className="detail-icon">🏫</span>
                              <span className="detail-label">Room:</span>
                              <span className="detail-value">{classItem.room}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {timeStatus.status === 'ongoing' && (
                        <div className="live-indicator-modern">
                          <div className="pulse-dot-live"></div>
                          <span className="live-text">Class is Live!</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSchedule;
