# DataNextBlogs - InMotionHosting Deployment Guide

## Prerequisites
- InMotionHosting account with Node.js support
- cPanel access
- SSH access enabled
- MySQL database created

## Step 1: Prepare Your Hosting Environment

### 1.1 Set Up Node.js via cPanel
1. Log in to cPanel
2. Navigate to **Software** → **Node.js Manager**
3. Create new Node.js app with:
   - **Node.js Version**: 18.x or higher
   - **Application Root**: `/home/username/public_html/datanextblogs`
   - **Application Startup File**: `server.js`
   - **Application URL**: Your domain
4. Note the allocated **PORT** (usually automatically assigned, e.g., 3000)

### 1.2 Create MySQL Database
1. Go to **Databases** → **MySQL Databases**
2. Create new database (e.g., `blog_db`)
3. Create MySQL user and assign privileges
4. Note credentials for `.env` configuration

## Step 2: Upload Your Project

### 2.1 Via SSH (Recommended)
```bash
# SSH into your server
ssh username@your-server-ip

# Navigate to your directory
cd public_html

# Clone your repository or upload files
git clone https://github.com/PrashantBhise/data-next-insights.git datanextblogs
cd datanextblogs

# Install dependencies
npm install --production
```

### 2.2 Via FTP (Alternative)
1. Use FileZilla or similar FTP client
2. Connect with your FTP credentials
3. Upload all files to `public_html/datanextblogs/`
4. Exclude `node_modules/` folder
5. Upload `node_modules/` separately or run `npm install` via SSH

## Step 3: Configure Environment Variables

### 3.1 Update `.env` File
```bash
# Edit the .env file in your app directory
nano /home/username/public_html/datanextblogs/.env
```

Replace with your InMotionHosting credentials:
```
PORT=3000
NODE_ENV=production

# Database Configuration
DB_HOST=your-server-ip
DB_USER=database_user
DB_PASSWORD=your_password
DB_NAME=blog_db
DB_PORT=3306

# Site Configuration
SITE_NAME=DataNextBlogs
SITE_URL=https://yourdomain.com
SITE_DESCRIPTION=Your site description

# Security
SESSION_SECRET=your-random-secret-key-here
```

## Step 4: Set Up Reverse Proxy

InMotionHosting automatically handles this in Node.js Manager, but verify:
1. Check that your domain is pointing to the Node.js app port
2. Ensure SSL certificate is applied (automatic with AutoSSL)

## Step 5: Import Database

### 5.1 Via phpMyAdmin
1. Go to cPanel → **phpMyAdmin**
2. Select your database
3. Click **Import** tab
4. Upload `database_complete.sql` from the project
5. Click **Go**

### 5.2 Via SSH
```bash
# SSH into server
ssh username@your-server-ip

# Navigate to your project
cd public_html/datanextblogs

# Import database
mysql -u database_user -p blog_db < database_complete.sql
# Enter your database password when prompted

# Run optimization indexes
mysql -u database_user -p blog_db < OPTIMIZATION_INDEXES.sql
```

## Step 6: Restart Node.js Application

1. Go to cPanel → **Node.js Manager**
2. Click **Restart** on your application
3. Verify the application is running (check status should show "Running")

## Step 7: Verify Everything is Working

```bash
# SSH into server
ssh username@your-server-ip

# Check Node process
ps aux | grep node

# Check application logs
tail -f /home/username/public_html/datanextblogs/logs/error.log

# Test database connection
cd /home/username/public_html/datanextblogs
node -e "require('dotenv').config(); require('./config/database').promisePool.query('SELECT 1')"
```

## Step 8: Set Up SSL/TLS Certificate

1. Go to **AutoSSL** in cPanel
2. Run AutoSSL for your domain
3. Verify HTTPS is working: `https://yourdomain.com`

## Step 9: Configure Backups

### 9.1 Database Backups
1. Go to cPanel → **Backup**
2. Set up automatic daily/weekly backups
3. Store backups securely

### 9.2 File Backups
Use cPanel's backup feature to backup `/home/username/public_html/datanextblogs`

## Troubleshooting

### Application Won't Start
```bash
# Check Node.js logs
tail -f /home/username/public_html/datanextblogs/logs/error.log

# Check npm packages
npm list

# Reinstall dependencies
npm install --production
```

### Database Connection Error
```bash
# Test MySQL connection
mysql -h your-server-ip -u database_user -p -e "SELECT 1;"

# Verify .env file settings
cat .env | grep DB_
```

### Domain Not Resolving
1. Check DNS settings in cPanel
2. Ensure domain is pointing to correct IP
3. Wait 24-48 hours for DNS propagation

### Port Already in Use
1. Go to Node.js Manager
2. Reassign to different port
3. Restart application

## Performance Optimization for InMotionHosting

### 1. Enable Caching
```bash
# Already configured in server.js with helmet and compression
# Verify in cPanel under Optimize Website
```

### 2. Enable CDN (Optional)
1. Go to cPanel → **CDN Integration** (if available)
2. Configure Cloudflare or similar service
3. Point domain to CDN nameservers

### 3. Monitor Resources
1. Go to cPanel → **Resource Usage**
2. Monitor CPU, memory, and bandwidth
3. Upgrade plan if needed

## Ongoing Maintenance

### Regular Updates
```bash
# SSH into server
cd /home/username/public_html/datanextblogs

# Update packages monthly
npm update

# Commit changes to git
git add package.json package-lock.json
git commit -m "Update dependencies"
git push origin master
```

### Monitor Logs
```bash
# Check application errors
tail -f /home/username/public_html/datanextblogs/logs/error.log

# Check access logs
tail -f /home/username/public_html/datanextblogs/logs/access.log
```

## Support Resources

- [InMotionHosting Node.js Support](https://www.inmotionhosting.com/support/)
- [Express.js Documentation](https://expressjs.com/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [GitHub Repository](https://github.com/PrashantBhise/data-next-insights)

## Next Steps

1. Contact InMotionHosting support if you need help with Node.js setup
2. Test your application thoroughly before going live
3. Set up monitoring and automated alerts
4. Create comprehensive documentation for your team

---

**Last Updated**: December 7, 2025
**Project**: DataNextBlogs v1.0.0
