# 🚀 Quick Start Guide for XAMPP MySQL

## Step 1: Start XAMPP

1. Open **XAMPP Control Panel**
2. Click **Start** next to **Apache**
3. Click **Start** next to **MySQL**

## Step 2: Import Database

### Option A: Using phpMyAdmin (Recommended)

1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Click on **"New"** in the left sidebar
3. Database name: `datanext_blogs`
4. Collation: `utf8mb4_unicode_ci`
5. Click **Create**
6. Click on the newly created `datanext_blogs` database
7. Click **Import** tab at the top
8. Click **Choose File**
9. Select `database_complete.sql` from your project folder
10. Scroll down and click **Import**

### Option B: Using MySQL Command Line

1. Open Command Prompt
2. Navigate to your project folder:
   ```bash
   cd "d:\Ganesh Chavan\datanextblogs"
   ```
3. Run:
   ```bash
   "C:\xampp\mysql\bin\mysql.exe" -u root -p < database_complete.sql
   ```
4. Press Enter (no password for default XAMPP)

## Step 3: Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. The `.env` file is already configured for XAMPP:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=datanext_blogs
   DB_PORT=3306
   ```

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Start the Application

```bash
npm run dev
```

## Step 6: Visit Your Website

Open your browser and go to: **http://localhost:3000**

## 📊 Sample Data Included

### 5 Blog Posts:
1. Getting Started with Node.js in 2025
2. Top 10 JavaScript Frameworks for 2025
3. Building RESTful APIs with Express.js
4. Introduction to MongoDB and Mongoose
5. Modern CSS: Flexbox vs Grid Layout

### 5 Web Stories:
1. Top 5 JavaScript Tips
2. Web Design Trends 2025
3. React Hooks Explained
4. Node.js Best Practices
5. CSS Grid Mastery

### 5 Categories:
- Technology
- Web Development
- Mobile Apps
- AI & Machine Learning
- Design

### 3 Users:
- John Doe
- Jane Smith
- Mike Johnson

## 🔍 Verify Database

To check if everything is imported correctly:

1. Go to phpMyAdmin: `http://localhost/phpmyadmin`
2. Click on `datanext_blogs` database
3. You should see 4 tables:
   - `blogs` (5 records)
   - `categories` (5 records)
   - `users` (3 records)
   - `webstories` (5 records)

## 🎯 Test Your Website

### Home Page
- Should show featured and latest blogs
- http://localhost:3000/

### All Blogs
- Should show 5 blog posts with pagination
- http://localhost:3000/blogs

### Single Blog
- Click any blog card to view full post
- http://localhost:3000/blog/getting-started-nodejs-2025

### Categories
- Browse blogs by category
- http://localhost:3000/categories

### Web Stories
- View story grid
- http://localhost:3000/webstories

### Single Story
- Click any story to view in full-screen
- http://localhost:3000/webstory/top-5-javascript-tips

## ❌ Troubleshooting

### Database Connection Error
- Check if MySQL is running in XAMPP
- Verify database name is `datanext_blogs`
- Check if `.env` file exists

### Port 3000 Already in Use
Change port in `.env`:
```env
PORT=3001
```

### Import Failed in phpMyAdmin
- Make sure you selected the correct database first
- Check file encoding (should be UTF-8)
- Try importing in smaller chunks if needed

### Blogs Not Showing
- Check if database import was successful
- Verify all 4 tables exist with data
- Check browser console for errors

## 🎉 Success!

If you see blogs and web stories on your website, everything is working correctly!

## 📝 Next Steps

1. **Customize Content**: Update blog posts and stories in phpMyAdmin
2. **Add More Data**: Insert your own blogs and stories
3. **Customize Design**: Edit Tailwind classes in EJS files
4. **Configure SEO**: Update meta tags in `.env` file

## 🔗 Useful Links

- Website: http://localhost:3000
- phpMyAdmin: http://localhost/phpmyadmin
- XAMPP Control Panel: C:\xampp\xampp-control.exe

Enjoy your blogging website! 🚀
