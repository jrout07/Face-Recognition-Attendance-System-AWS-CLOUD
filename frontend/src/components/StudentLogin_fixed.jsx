import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import QrReader from 'react-qr-reader';
import StudentSchedule from './StudentSchedule';

export default function StudentLogin(){
  const [form, setForm] = useState({userId:'', password:''});
  const [logged, setLogged] = useState(false);
  const [step, setStep] = useState('login');
  const [qrScanning, setQrScanning] = useState(false);
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [currentStream, setCurrentStream] = useState(null);
  const [facingMode, setFacingMode] = useState('user');
  const [deviceCapabilities, setDeviceCapabilities] = useState({ canSwitch: false });
  const [isMobile, setIsMobile] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const videoRef = useRef(null);

  // Mobile device detection
  useEffect(() => {
    const checkMobile = () => {
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                            window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
      
      // Default to back camera for mobile devices
      if (isMobileDevice) {
        setFacingMode('environment');
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Check camera capabilities
  useEffect(() => {
    const checkCameraCapabilities = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        setDeviceCapabilities({ 
          canSwitch: videoDevices.length > 1,
          deviceCount: videoDevices.length 
        });
      } catch (error) {
        console.log('Camera enumeration not supported');
      }
    };

    // Cleanup stream when component unmounts
    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const login = async () => {
    if (!form.userId || !form.password) {
      setStatus('Please enter both Student ID and Password');
      return;
    }
    
    try {
      setIsLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
        userId: form.userId,
        password: form.password,
        role: 'student'
      });

      if (res.data.success) {
        setLogged(true);
        setStatus('Login successful! You can now scan QR codes to mark attendance.');
        setStep('options');
      } else {
        setStatus('Login failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('Login error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const switchCamera = () => {
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newFacingMode);
    
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
  };

  const startQRScanning = () => {
    setQrScanning(true);
    setStep('scanning');
    setStatus('Position the QR code within the camera frame...');
  };

  const stopQRScanning = () => {
    setQrScanning(false);
    setStep('options');
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
  };

  const resetProcess = () => {
    setStep('options');
    setAttendanceMarked(false);
    setStatus('');
    setShowSchedule(false);
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
  };

  const handleScan = async (data) => {
    if (!data) return;
    
    try {
      setIsLoading(true);
      setStatus('Processing QR code...');
      
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/student/scan-qr`, {
        qrData: data,
        studentId: form.userId,
        cameraType: facingMode, // Send camera type info
        deviceInfo: {
          isMobile,
          userAgent: navigator.userAgent,
          screenSize: `${window.innerWidth}x${window.innerHeight}`
        }
      });

      if (res.data.success) {
        setAttendanceMarked(true);
        setQrScanning(false);
        setStep('success');
        setStatus(`Attendance marked successfully for ${res.data.className}! ✅`);
        
        // Stop camera stream
        if (currentStream) {
          currentStream.getTracks().forEach(track => track.stop());
          setCurrentStream(null);
        }
      } else {
        setStatus('QR scan failed: ' + res.data.error);
      }
    } catch (err) {
      setStatus('QR scan error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleError = (err) => {
    console.error(err);
    setStatus('Camera error: ' + err.message);
  };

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
            <span className="icon-emoji">🎓</span>
          </div>
          <h1 className="gradient-text-primary">Student Portal</h1>
          <p className="header-description">Quick & Secure Attendance Marking</p>
        </div>
      </div>

      {/* Step Indicator */}
      {logged && (
        <div className="step-indicator">
          <div className={`step ${step === 'options' ? 'active' : step === 'scanning' || step === 'success' ? 'completed' : ''}`}>
            <div className="step-circle">
              <span className="step-icon">🏠</span>
            </div>
            <span className="step-label">Dashboard</span>
          </div>
          
          <div className="step-line"></div>
          
          <div className={`step ${step === 'scanning' ? 'active' : step === 'success' ? 'completed' : ''}`}>
            <div className="step-circle">
              <span className="step-icon">📱</span>
            </div>
            <span className="step-label">Scan QR</span>
          </div>
          
          <div className="step-line"></div>
          
          <div className={`step ${step === 'success' ? 'active completed' : ''}`}>
            <div className="step-circle">
              <span className="step-icon">✅</span>
            </div>
            <span className="step-label">Success</span>
          </div>
        </div>
      )}

      {/* Login Form */}
      {step === 'login' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-icon-small">🔐</div>
            <h3 className="card-title-modern">Student Login</h3>
            <p className="card-subtitle">Access your attendance dashboard</p>
          </div>

          <div className="modern-card-content">
            <div className="modern-form-group">
              <label className="modern-label">
                <span className="label-icon">👤</span>
                Student ID
              </label>
              <div className="input-wrapper">
                <input 
                  className="modern-input"
                  placeholder="Enter your student ID"
                  value={form.userId}
                  onChange={e => setForm({...form, userId: e.target.value})}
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
              onClick={login}
              disabled={isLoading}
            >
              <span className="btn-content">
                {isLoading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">🚀</span>
                    Access Portal
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Options */}
      {step === 'options' && (
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">🏠</div>
                <h3 className="card-title-modern">Welcome, {form.userId}!</h3>
                <p className="card-subtitle">Choose an action to continue</p>
              </div>
              <div className="header-actions">
                <button 
                  className="modern-btn-outline compact"
                  onClick={() => setLogged(false) || setStep('login')}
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
            <div className="action-grid">
              <div className="action-card primary-action" onClick={startQRScanning}>
                <div className="action-icon">📱</div>
                <h4 className="action-title">Scan QR Code</h4>
                <p className="action-description">Mark your attendance by scanning the teacher's QR code</p>
                <div className="action-badge">
                  {isMobile ? (
                    <span className="badge mobile">📱 Mobile Optimized</span>
                  ) : (
                    <span className="badge desktop">🖥️ Desktop</span>
                  )}
                </div>
              </div>

              <div className="action-card secondary-action" onClick={() => setShowSchedule(!showSchedule)}>
                <div className="action-icon">📅</div>
                <h4 className="action-title">View Schedule</h4>
                <p className="action-description">Check your class timetable and attendance history</p>
                <div className="action-badge">
                  <span className="badge info">📊 Track Progress</span>
                </div>
              </div>
            </div>

            {/* Mobile Tips */}
            {isMobile && (
              <div className="mobile-tips">
                <h4 className="tips-title">📱 Mobile Tips</h4>
                <div className="tips-grid">
                  <div className="tip-item">
                    <span className="tip-icon">📷</span>
                    <span className="tip-text">Back camera will be used for better QR scanning</span>
                  </div>
                  <div className="tip-item">
                    <span className="tip-icon">🔄</span>
                    <span className="tip-text">You can switch cameras if needed</span>
                  </div>
                  <div className="tip-item">
                    <span className="tip-icon">💡</span>
                    <span className="tip-text">Hold steady and ensure good lighting</span>
                  </div>
                </div>
              </div>
            )}

            {/* Schedule Toggle */}
            {showSchedule && (
              <div className="schedule-section">
                <StudentSchedule userId={form.userId} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Scanner */}
      {step === 'scanning' && (
        <div className="modern-card slideInUp qr-scanner-card">
          <div className="card-glow scanner-glow"></div>
          <div className="modern-card-header">
            <div className="header-content-flex">
              <div className="header-text">
                <div className="header-icon-small">📱</div>
                <h3 className="card-title-modern">QR Code Scanner</h3>
                <p className="card-subtitle">
                  {isMobile ? 'Hold your phone steady over the QR code' : 'Position the QR code in the camera view'}
                </p>
              </div>
              <div className="header-actions">
                {deviceCapabilities.canSwitch && (
                  <button 
                    className="modern-btn-outline compact"
                    onClick={switchCamera}
                  >
                    <span className="btn-content">
                      <span className="btn-icon">🔄</span>
                      Switch
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="modern-card-content">
            <div className="qr-scanner-container">
              <div className="scanner-frame">
                <QrReader
                  delay={300}
                  onError={handleError}
                  onScan={handleScan}
                  style={{ width: '100%' }}
                  facingMode={facingMode}
                />
                
                {/* Scanner Overlay */}
                <div className="scanner-overlay">
                  <div className="scanner-target">
                    <div className="scanner-corners">
                      <div className="corner top-left"></div>
                      <div className="corner top-right"></div>
                      <div className="corner bottom-left"></div>
                      <div className="corner bottom-right"></div>
                    </div>
                    <div className="scanning-line"></div>
                  </div>
                </div>
              </div>

              {/* Scanner Status */}
              <div className="scanner-status">
                <div className="status-indicator">
                  <div className="pulse-dot"></div>
                  <span className="status-text">
                    {isLoading ? 'Processing...' : 'Ready to scan'}
                  </span>
                </div>
                
                <div className="camera-info">
                  <span className="camera-badge">
                    📷 {facingMode === 'environment' ? 'Back Camera' : 'Front Camera'}
                  </span>
                  {isMobile && (
                    <span className="mobile-badge">📱 Mobile Mode</span>
                  )}
                </div>
              </div>

              {/* Scanner Instructions */}
              <div className="scanner-instructions">
                <div className="instruction-item">
                  <span className="instruction-icon">🎯</span>
                  <span className="instruction-text">Center the QR code in the frame</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">💡</span>
                  <span className="instruction-text">Ensure good lighting</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">📏</span>
                  <span className="instruction-text">Keep steady at arm's length</span>
                </div>
              </div>

              <button 
                className="modern-btn-outline full-width"
                onClick={stopQRScanning}
                disabled={isLoading}
              >
                <span className="btn-content">
                  <span className="btn-icon">❌</span>
                  Cancel Scanning
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Show Student Schedule after successful attendance */}
      {attendanceMarked && (
        <div className="modern-card slideInUp success-card">
          <div className="card-glow success-glow"></div>
          <div className="modern-card-header">
            <div className="header-icon-small success-icon">✅</div>
            <h3 className="card-title-modern success-title">Attendance Confirmed!</h3>
            <p className="card-subtitle">Your attendance has been successfully recorded</p>
          </div>
          
          <div className="modern-card-content">
            <div className="success-animation">
              <div className="checkmark-circle">
                <div className="checkmark"></div>
              </div>
            </div>
            
            <StudentSchedule userId={form.userId} />
            
            <div className="modern-card-footer">
              <button 
                className="modern-btn-outline full-width"
                onClick={resetProcess}
              >
                <span className="btn-content">
                  <span className="btn-icon">📚</span>
                  Mark Attendance for Another Class
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Alert */}
      {status && (
        <div className={`modern-alert ${
          status.includes('successful') || status.includes('verified') || status.includes('set') 
            ? 'alert-success' 
            : status.includes('failed') || status.includes('error') || status.includes('Error')
            ? 'alert-error' 
            : 'alert-info'
        }`}>
          <div className="alert-content">
            <div className="alert-icon">
              {status.includes('successful') || status.includes('verified') || status.includes('set') 
                ? '✅' 
                : status.includes('failed') || status.includes('error') || status.includes('Error')
                ? '❌' 
                : 'ℹ️'}
            </div>
            <div className="alert-text">{status}</div>
          </div>
        </div>
      )}
    </div>
  );
}
