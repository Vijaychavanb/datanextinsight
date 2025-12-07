# InMotionHosting Quick Deployment Checklist

## Pre-Deployment Checklist (5-10 minutes)

- [ ] InMotionHosting account created and active
- [ ] cPanel access verified
- [ ] SSH access enabled
- [ ] Node.js version available (18.x or higher)
- [ ] MySQL database created
- [ ] MySQL user created with full privileges
- [ ] Domain name registered and pointing to server
- [ ] SSL/TLS certificate requested (AutoSSL available)

## Deployment Steps (15-30 minutes)

### Step 1: Set Up Node.js Application (5 minutes)
```bash
# 1. Log in to cPanel
# 2. Go to Software > Node.js Manager
# 3. Click "Create Node.js App"
# 4. Fill in:
#    - Node.js Version: 18.x LTS
#    - Application Root: public_html/datanextblogs
#    - Application Startup File: server.js
#    - Application URL: yourdomain.com
# 5. Click "Create"
# 6. Note the PORT assigned (usually 3000)
```

### Step 2: Upload Project Files (5 minutes)
```bash
# Via SSH:
ssh username@your-server.com
cd public_html
git clone https://github.com/PrashantBhise/data-next-insights.git datanextblogs
cd datanextblogs
npm install --production
```

### Step 3: Set Up Database (5 minutes)
```bash
# 1. Go to cPanel > Databases > MySQL Databases
# 2. Create new database: "blog_db"
# 3. Create user: "blog_user"
# 4. Assign user to database with ALL PRIVILEGES
# 5. Import database:

mysql -u blog_user -p blog_db < database_complete.sql
# When prompted, enter your database password

# 6. Apply indexes:
mysql -u blog_user -p blog_db < OPTIMIZATION_INDEXES.sql
```

### Step 4: Configure Environment (5 minutes)
```bash
# SSH into server
ssh username@your-server.com
cd public_html/datanextblogs

# Edit .env file
nano .env

# Update with your values:
# - PORT=3000 (or assigned port)
# - DB_HOST=localhost
# - DB_USER=blog_user
# - DB_PASSWORD=your_password
# - DB_NAME=blog_db
# - SITE_URL=https://yourdomain.com
# - SESSION_SECRET=generate-random-string

# Save and exit (Ctrl+X, then Y, then Enter)
```

### Step 5: Start Application (2 minutes)
```bash
# Go to cPanel > Node.js Manager
# Click "Restart" on your application
# Wait 10-15 seconds
# Check status shows "Running"
```

### Step 6: Verify Deployment (2 minutes)
```bash
# Test your domain
https://yourdomain.com

# Check if you see your blog home page
# Test navigation and database connectivity
```

## Post-Deployment Verification

- [ ] Home page loads (https://yourdomain.com)
- [ ] Blog listing page works (/blogs)
- [ ] Single blog page loads (/blog/[slug])
- [ ] Search functionality works
- [ ] Contact form submits (check database)
- [ ] Mobile menu toggle works
- [ ] SSL certificate shows green lock
- [ ] No console errors in browser DevTools

## Common Issues & Solutions

### Application shows blank page
```bash
# Check logs
tail -f logs/error.log
tail -f logs/app.log

# Restart application
# Check .env file is properly configured
```

### Database connection error
```bash
# Test connection
mysql -h localhost -u blog_user -p blog_db -e "SELECT 1;"

# Verify .env database credentials match cPanel settings
cat .env | grep DB_
```

### 502 Bad Gateway
```bash
# Application not running, restart it:
# cPanel > Node.js Manager > Restart

# Check if port is correct in .env
grep PORT .env

# Check application process
ps aux | grep node
```

### DNS/Domain not working
```bash
# Check domain points to server IP
# Wait 24-48 hours for DNS propagation
# Clear browser cache and try again
```

## Performance Tuning (Optional)

```bash
# Update npm packages monthly
npm update

# Check Node.js version for updates
node --version

# Monitor resource usage
# cPanel > Resource Usage

# Enable CDN if available
# cPanel > CDN Integration
```

## Backup & Maintenance

```bash
# Daily backups via cPanel > Backup
# Or via SSH:
tar -czf datanextblogs-backup-$(date +%Y%m%d).tar.gz datanextblogs/
mysqldump -u blog_user -p blog_db > blog_db-backup-$(date +%Y%m%d).sql

# Push changes to GitHub
git add .
git commit -m "Production deployment"
git push origin master
```

## Getting Help

- **InMotionHosting Support**: https://www.inmotionhosting.com/support/
- **Live Chat**: Available 24/7
- **Knowledge Base**: Extensive documentation
- **Email Support**: support@inmotionhosting.com

## Important Notes

⚠️ **Security:**
- Change SESSION_SECRET to a random string
- Use HTTPS only (AutoSSL available)
- Keep Node.js updated
- Regularly backup database and files

⚠️ **Performance:**
- Monitor CPU and memory usage
- Scale up if needed
- Enable caching (already configured)
- Use CDN for static assets

⚠️ **Maintenance:**
- Check logs regularly for errors
- Update npm packages monthly
- Test backups quarterly
- Document any custom configurations

---

**Estimated Time**: 30-45 minutes total
**Difficulty Level**: Intermediate
**Support Available**: 24/7 from InMotionHosting
