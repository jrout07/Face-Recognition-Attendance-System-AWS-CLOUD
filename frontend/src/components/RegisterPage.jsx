import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';

export default function RegisterPage(){
  const videoRef = useRef(null);
  const [form, setForm] = useState({name:'', email:'', role:'student'});
  const [captured, setCaptured] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [cameraStarted, setCameraStarted] = useState(false);
  const [currentStream, setCurrentStream] = useState(null);
  const [facingMode, setFacingMode] = useState('user'); // 'user' for front, 'environment' for back
  const [deviceCapabilities, setDeviceCapabilities] = useState({ canSwitch: false });

  // Check if device supports camera switching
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
    checkCameraCapabilities();
  }, []);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [currentStream]);

  const startCamera = async () => {
    try {
      setIsLoading(true);
      
      // Stop existing stream if any
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoRef.current.srcObject = stream;
      setCurrentStream(stream);
      setCameraStarted(true);
      setStatus(`Camera started (${facingMode === 'user' ? 'Front' : 'Back'} camera)`);
    } catch (error) {
      setStatus('Error accessing camera. Please check permissions');
      console.error('Camera error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const switchCamera = async () => {
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newFacingMode);
    if (cameraStarted) {
      // Restart camera with new facing mode
      await startCamera();
    }
  };

  const capture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg');
    setCaptured(data);
    setStatus('Photo captured successfully');
  };

  const submit = async () => {
    if (!captured) {
      setStatus('Please capture your face first');
      return;
    }
    if (!form.name || !form.email) {
      setStatus('Please fill in all required fields');
      return;
    }
    
    try {
      setIsLoading(true);
      setStatus('Checking for duplicate faces and processing registration...');
      
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/register`, {
        ...form, 
        imageBase64: captured
      });
      
      setStatus(`Registration successful! Face data stored in AWS. Your ID: ${res.data.userId}`);
      
      // Clear form after successful registration
      setForm({name:'', email:'', role:'student'});
      setCaptured(null);
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.code === 'DUPLICATE_FACE') {
        setStatus('❌ ' + err.response.data.error);
      } else if (err.response?.status === 500) {
        setStatus('AWS Service Error: ' + (err?.response?.data?.error || 'Please check AWS configuration'));
      } else {
        setStatus('Registration failed: ' + (err?.response?.data?.error || err.message));
      }
    } finally {
      setIsLoading(false);
    }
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
            <span className="icon-emoji">📝</span>
          </div>
          <h1 className="gradient-text-primary">User Registration</h1>
          <p className="header-description">Create your secure biometric profile</p>
        </div>
      </div>
      
      <div className="modern-grid-layout">
        {/* Personal Information Card */}
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-icon-small">👤</div>
            <h3 className="card-title-modern">Personal Information</h3>
            <p className="card-subtitle">Enter your details to create an account</p>
          </div>
          
          <div className="modern-card-content">
            <div className="modern-form-group">
              <label className="modern-label">
                <span className="label-icon">📛</span>
                Full Name
              </label>
              <div className="input-wrapper">
                <input 
                  className="modern-input"
                  placeholder="Enter your full name" 
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} 
                />
                <div className="input-effect"></div>
              </div>
            </div>
            
            <div className="modern-form-group">
              <label className="modern-label">
                <span className="label-icon">📧</span>
                Email Address
              </label>
              <div className="input-wrapper">
                <input 
                  className="modern-input"
                  placeholder="Enter your email address" 
                  type="email"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})} 
                />
                <div className="input-effect"></div>
              </div>
            </div>
            
            <div className="modern-form-group">
              <label className="modern-label">
                <span className="label-icon">🎭</span>
                Role
              </label>
              <div className="select-wrapper">
                <select 
                  className="modern-select"
                  value={form.role}
                  onChange={e => setForm({...form, role: e.target.value})}
                >
                  <option value="student">🎓 Student</option>
                  <option value="teacher">👨‍🏫 Teacher</option>
                </select>
                <div className="select-arrow">▼</div>
              </div>
            </div>
          </div>
        </div>

        {/* Face Capture Card */}
        <div className="modern-card slideInUp">
          <div className="card-glow"></div>
          <div className="modern-card-header">
            <div className="header-icon-small">📸</div>
            <h3 className="card-title-modern">Biometric Capture</h3>
            <p className="card-subtitle">AWS Rekognition face enrollment</p>
          </div>
          
          <div className="modern-card-content">
            <div className="video-container-modern">
              <div className="video-frame">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="modern-video"
                />
                <div className="video-overlay">
                  <div className="face-detection-frame"></div>
                </div>
              </div>
              
              {cameraStarted && (
                <div className="camera-status-modern">
                  <div className="status-indicator-group">
                    <span className="status-dot pulse-glow"></span>
                    <span className="status-text">
                      {facingMode === 'user' ? '📷 Front Camera' : '📹 Back Camera'} Active
                    </span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="modern-button-group vertical">
              <button 
                className={`modern-btn-${cameraStarted ? 'secondary' : 'primary'}`}
                onClick={startCamera}
                disabled={isLoading}
              >
                <span className="btn-content">
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Starting...
                    </>
                  ) : cameraStarted ? (
                    <>
                      <span className="btn-icon">✅</span>
                      Camera Active
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">📷</span>
                      Start Camera
                    </>
                  )}
                </span>
              </button>
              
              {deviceCapabilities.canSwitch && cameraStarted && (
                <button 
                  className="modern-btn-secondary"
                  onClick={switchCamera}
                  disabled={isLoading}
                  title="Switch between front and back camera"
                >
                  <span className="btn-content">
                    <span className="btn-icon">🔄</span>
                    Switch Camera
                  </span>
                </button>
              )}
              
              <button 
                className="modern-btn-primary"
                onClick={capture}
                disabled={!cameraStarted || isLoading}
              >
                <span className="btn-content">
                  <span className="btn-icon">📸</span>
                  Capture Photo
                </span>
              </button>
            </div>
            
            {captured && (
              <div className="captured-photo-modern">
                <div className="photo-frame">
                  <img src={captured} className="captured-image-modern" alt="Captured face" />
                  <div className="photo-overlay">
                    <div className="success-checkmark">✓</div>
                  </div>
                </div>
                <p className="capture-success-text">
                  <span className="success-icon">✅</span>
                  Photo captured successfully
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Registration Card */}
      <div className="modern-card slideInUp full-width">
        <div className="modern-card-content">
          <button 
            className="modern-btn-primary full-width large"
            onClick={submit}
            disabled={isLoading || !captured}
          >
            <span className="btn-content">
              {isLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  Registering with AWS...
                </>
              ) : (
                <>
                  <span className="btn-icon">🚀</span>
                  Submit Registration
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      {status && (
        <div className={`modern-alert ${
          status.includes('successful') || status.includes('captured') 
            ? 'alert-success' 
            : status.includes('Error') || status.includes('failed') 
            ? 'alert-error' 
            : 'alert-info'
        }`}>
          <div className="alert-content">
            <div className="alert-icon">
              {status.includes('successful') || status.includes('captured') 
                ? '✅' 
                : status.includes('Error') || status.includes('failed') 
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
