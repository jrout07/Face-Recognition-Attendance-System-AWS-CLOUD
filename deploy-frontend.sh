#!/bin/bash

# Frontend S3 Deployment Script for Online Attendance System
# This script builds and deploys the React frontend to AWS S3

echo "🚀 Starting Frontend Deployment to AWS S3..."

# Configuration
BUCKET_NAME="attendance-system-frontend-$(date +%s)"  # Unique bucket name
REGION="us-east-1"
DIST_FOLDER="./frontend/dist"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first:"
    echo "  brew install awscli  # On macOS"
    echo "  Then configure with: aws configure"
    exit 1
fi

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &> /dev/null; then
    print_error "AWS CLI is not configured. Please run:"
    echo "  aws configure"
    echo "And provide your AWS credentials"
    exit 1
fi

print_status "AWS CLI is configured ✓"

# Build the frontend
print_status "Building the React application..."
cd frontend

if npm run build; then
    print_success "Build completed successfully!"
else
    print_error "Build failed. Please check for errors."
    exit 1
fi

cd ..

# Check if dist folder exists
if [ ! -d "$DIST_FOLDER" ]; then
    print_error "Build folder not found at $DIST_FOLDER"
    exit 1
fi

# Create S3 bucket
print_status "Creating S3 bucket: $BUCKET_NAME"
if aws s3 mb s3://$BUCKET_NAME --region $REGION; then
    print_success "Bucket created successfully!"
else
    print_error "Failed to create bucket. It might already exist."
    # Try to continue anyway
fi

# Upload files to S3
print_status "Uploading files to S3..."
if aws s3 sync $DIST_FOLDER s3://$BUCKET_NAME --delete; then
    print_success "Files uploaded successfully!"
else
    print_error "Failed to upload files to S3"
    exit 1
fi

# Configure bucket for static website hosting
print_status "Configuring S3 bucket for static website hosting..."
aws s3 website s3://$BUCKET_NAME --index-document index.html --error-document index.html

# Create bucket policy for public access
BUCKET_POLICY='{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::'$BUCKET_NAME'/*"
    }
  ]
}'

echo "$BUCKET_POLICY" > bucket-policy.json

# Apply bucket policy
print_status "Setting bucket policy for public access..."
if aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy file://bucket-policy.json; then
    print_success "Bucket policy applied successfully!"
else
    print_warning "Failed to apply bucket policy. You may need to enable public access manually."
fi

# Clean up temporary policy file
rm bucket-policy.json

# Set public access block configuration
print_status "Configuring public access block settings..."
aws s3api put-public-access-block --bucket $BUCKET_NAME --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

# Get website URL
WEBSITE_URL="http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"

print_success "🎉 Deployment completed successfully!"
echo ""
echo "📋 Deployment Summary:"
echo "  • Bucket Name: $BUCKET_NAME"
echo "  • Region: $REGION"
echo "  • Website URL: $WEBSITE_URL"
echo ""
echo "🌐 Your frontend is now accessible at:"
echo "  $WEBSITE_URL"
echo ""
echo "📝 Next Steps:"
echo "  1. Update your backend CORS settings to allow this domain"
echo "  2. Update your frontend environment variables if needed"
echo "  3. Test the application thoroughly"
echo ""
echo "💡 Useful Commands:"
echo "  • Update deployment: aws s3 sync $DIST_FOLDER s3://$BUCKET_NAME --delete"
echo "  • View bucket contents: aws s3 ls s3://$BUCKET_NAME --recursive"
echo "  • Delete bucket: aws s3 rb s3://$BUCKET_NAME --force"
