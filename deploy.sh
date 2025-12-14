#!/bin/bash
# DataNextBlogs - InMotionHosting Automated Setup Script
# This script automates the deployment process on InMotionHosting
# Usage: bash deploy.sh

set -e  # Exit on error

echo "=========================================="
echo "DataNextBlogs - InMotionHosting Deployment"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${GREEN}[STEP]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if running as correct user
print_step "Checking prerequisites..."

if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root directory."
    exit 1
fi

if [ ! -f ".env" ]; then
    print_warning ".env file not found. Copying from .env.example..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        print_step "Created .env file. Please edit it with your database credentials."
        print_step "Run 'nano .env' to configure your database connection."
        exit 0
    else
        print_error ".env file is required. Please create one."
        exit 1
    fi
fi

# Create logs directory
print_step "Creating logs directory..."
mkdir -p logs
chmod 755 logs

# Install dependencies
print_step "Installing npm dependencies..."
npm install --production

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Build Tailwind CSS for production
print_step "Building Tailwind CSS for production..."
npx tailwindcss -i ./public/css/input.css -o ./public/css/style.css

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} Tailwind CSS built successfully"
else
    print_error "Failed to build Tailwind CSS"
    exit 1
fi

# Test database connection
print_step "Testing database connection..."
node -e "
require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

pool.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    }
    console.log('✓ Database connection successful');
    connection.release();
    pool.end();
});
" || {
    print_error "Database connection test failed. Check your .env configuration."
    exit 1
}

# Create necessary directories
print_step "Creating required directories..."
mkdir -p public/uploads
mkdir -p logs
chmod 755 public/uploads
chmod 755 logs

# Set proper permissions
print_step "Setting file permissions..."
chmod 644 .env
chmod 755 server.js
find . -type d -exec chmod 755 {} \;
find . -type f -name "*.js" -o -name "*.json" -o -name "*.sql" | xargs chmod 644

# Display next steps
echo ""
echo -e "${GREEN}=========================================="
echo "Deployment Setup Complete!"
echo "==========================================${NC}"
echo ""
print_step "Next steps:"
echo "1. Verify .env configuration:"
echo "   nano .env"
echo ""
echo "2. Test the application locally:"
echo "   npm start"
echo ""
echo "3. In cPanel Node.js Manager:"
echo "   - Click 'Restart' on your application"
echo "   - Verify status shows 'Running'"
echo ""
echo "4. Visit your domain:"
echo "   https://yourdomain.com"
echo ""
echo "5. Monitor logs if issues occur:"
echo "   tail -f logs/error.log"
echo ""
print_warning "Remember to update these before going live:"
echo "  - SITE_URL in .env"
echo "  - SESSION_SECRET in .env (should be a random string)"
echo "  - ADMIN_EMAIL in .env"
echo "  - SMTP settings if using email"
echo ""
