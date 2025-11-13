# 🎯 Smart Attendance System

A modern face recognition-based attendance system with a beautiful UI, built with React frontend and Node.js backend, powered by AWS services.

![Smart Attendance](https://img.shields.io/badge/Status-Modern%20UI-success)
![Tech Stack](https://img.shields.io/badge/Tech-React%20%7C%20Node.js%20%7C%20AWS-blue)
![AWS](https://img.shields.io/badge/AWS-DynamoDB%20%7C%20Rekognition%20%7C%20S3-orange)

## ✨ Features

- **🎨 Modern UI Design** - Beautiful, responsive interface with smooth animations
- **👤 Face Recognition** - AWS Rekognition for accurate face verification
- **📱 QR Code Integration** - Dynamic QR codes for attendance marking
- **🔐 Multi-Role Support** - Student, Teacher, and Admin roles
- **📊 Real-time Updates** - Live attendance tracking and status updates
- **☁️ AWS Integration** - DynamoDB, Rekognition, and S3 for scalability

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **CSS3** - Custom modern styling with gradients and animations
- **React Webcam** - Camera integration for face capture
- **React QR Reader** - QR code scanning functionality

### Backend
- **Node.js & Express** - RESTful API server
- **AWS SDK v3** - Latest AWS services integration
- **QRCode** - Dynamic QR code generation

### AWS Services
- **DynamoDB** - NoSQL database for users and attendance
- **Rekognition** - Face detection and recognition
- **S3** - Image storage and management

## 📋 Prerequisites

- Node.js 16+ installed
- AWS Account with access to DynamoDB, Rekognition, and S3
- Modern web browser with camera access

## ⚙️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install --legacy-peer-deps
```

### 2. AWS Configuration

Create AWS resources:

```bash
# Create DynamoDB Tables
aws dynamodb create-table --table-name Users --attribute-definitions AttributeName=userId,AttributeType=S --key-schema AttributeName=userId,KeyType=HASH --billing-mode PAY_PER_REQUEST

aws dynamodb create-table --table-name AttendanceSessions --attribute-definitions AttributeName=sessionId,AttributeType=S --key-schema AttributeName=sessionId,KeyType=HASH --billing-mode PAY_PER_REQUEST

aws dynamodb create-table --table-name Attendance --attribute-definitions AttributeName=attendanceId,AttributeType=S --key-schema AttributeName=attendanceId,KeyType=HASH --billing-mode PAY_PER_REQUEST

# Create S3 Bucket
aws s3 mb s3://your-face-recognition-bucket

# Create Rekognition Collection
aws rekognition create-collection --collection-id attendance-users --region us-east-1
```

### 3. Environment Configuration

Create `.env` file in the backend directory:

```env
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key

# AWS Resources
DYNAMODB_USERS_TABLE=Users
DYNAMODB_SESSIONS_TABLE=AttendanceSessions
DYNAMODB_ATTENDANCE_TABLE=Attendance
S3_BUCKET=your-face-recognition-bucket
REKOGNITION_COLLECTION_ID=attendance-users

# Configuration
FACE_MATCH_THRESHOLD=75
PORT=5002
```

Frontend environment is already configured in `.env` file.

### 4. Start the Application

```bash
# Start backend server (Terminal 1)
cd backend
npm start

# Start frontend development server (Terminal 2)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser to access the modern Smart Attendance System!

## 🎯 How to Use

### 👨‍🎓 For Students

1. **Register**: Click "Register New User" → Fill details → Capture face → Submit
2. **Login**: Use Student Login → Enter credentials → Verify face → Scan QR code
3. **Mark Attendance**: Successfully scan teacher's QR code to mark attendance

### 👩‍🏫 For Teachers

1. **Login**: Use Teacher Dashboard → Enter credentials
2. **Verify Face**: Capture and verify your face for security
3. **Generate QR**: Create QR codes for students to scan
4. **Monitor**: View real-time attendance counts

### ⚙️ For Admins

1. **Authenticate**: Use admin credentials (admin/admin123)
2. **Approve Users**: Review and approve pending registrations
3. **Manage System**: Oversee user management and system settings

## 🎨 UI Features

- **Gradient Backgrounds** - Beautiful color schemes
- **Smooth Animations** - Fade-in effects and transitions
- **Responsive Design** - Works on desktop and mobile
- **Status Indicators** - Real-time feedback with icons
- **Modern Cards** - Clean, organized layout
- **Loading States** - User-friendly loading indicators

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/verify-face` - Face verification

### Teacher Operations
- `POST /teacher/generate-qr` - Generate QR code
- `GET /teacher/attendance/:classId` - View attendance

### Admin Operations
- `GET /admin/pending` - Get pending registrations
- `POST /admin/approve` - Approve user registration

### Attendance
- `POST /attendance/mark` - Mark attendance

## 🚀 Deployment

### Backend Deployment (AWS Lambda/EC2)
1. Update environment variables for production
2. Deploy to AWS Lambda or EC2 instance
3. Update CORS settings for production domain

### Frontend Deployment (Netlify/Vercel)
1. Update `VITE_API_BASE_URL` to production backend URL
2. Build the project: `npm run build`
3. Deploy the `dist` folder

## 🔒 Security Considerations

- AWS credentials should never be exposed in frontend
- Implement proper authentication middleware
- Use HTTPS in production
- Regular security audits of face recognition accuracy
- Implement rate limiting for API endpoints

## 🛠️ Troubleshooting

### Common Issues

1. **Camera Access Denied**
   - Ensure browser permissions for camera access
   - Use HTTPS in production for camera access

2. **AWS Connection Issues**
   - Verify AWS credentials and region settings
   - Check AWS service limits and permissions

3. **Face Recognition Accuracy**
   - Ensure good lighting during face capture
   - Adjust `FACE_MATCH_THRESHOLD` if needed

## 📱 Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

---

**Built with ❤️ using modern web technologies and AWS services**

## Quick start (local)
1. Install backend deps:
   ```bash
   cd backend
   npm install
   ```
2. Edit `backend/.env` with your AWS credentials and table/bucket names.
3. Start backend:
   ```bash
   npm start
   ```
4. Install frontend deps:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173` (Vite dev server) and use the app.

## AWS Setup (if you want to deploy later)
- Create Rekognition collection:
  ```bash
  aws rekognition create-collection --collection-id attendance-users --region us-east-1
  ```
- Create DynamoDB tables: Users, AttendanceSessions, Attendance.
- Create S3 bucket and set `S3_BUCKET` in backend/.env
- Create IAM user with Rekognition/DynamoDB/S3 permissions and set keys in backend/.env
