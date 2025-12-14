const express = require('express');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const morgan = require('morgan');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

console.log('Server starting soon and works...');

const app = express();
const PORT = process.env.PORT || 3000;
app.set('trust proxy', true);
// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdn.ampproject.org", "https://fonts.googleapis.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdn.ampproject.org"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            fontSrc: ["'self'", "data:", "https://cdn.ampproject.org", "https://fonts.gstatic.com"],
            connectSrc: ["'self'", "https://cdn.ampproject.org", "https://fonts.googleapis.com", "https://fonts.gstatic.com"],
            frameSrc: ["'self'", "https://cdn.ampproject.org"],
        }
    }
}));

// Compression middleware for better performance
app.use(compression({
    level: 6, // Balance between compression ratio and speed (0-11, default 6)
    threshold: 1024, // Compress responses larger than 1KB
    filter: (req, res) => {
        // Don't compress images (already compressed)
        if (req.path.match(/\.(png|jpg|jpeg|gif|webp)$/i)) {
            return false;
        }
        return compression.filter(req, res);
    }
}));

// Cache control middleware for static assets (1 year for versioned assets, 1 month for others)
app.use((req, res, next) => {
    // Cache static assets for 30 days (images, CSS, JS)
    if (req.path.match(/\.(css|js|jpg|jpeg|png|gif|svg|woff|woff2|ttf|eot)$/i)) {
        res.set({
            'Cache-Control': 'public, max-age=2592000, immutable',
            'ETag': true // Enable ETag for efficient cache validation
        });
    }
    // Cache HTML pages for 1 hour
    else if (req.path.endsWith('.html') || req.path === '/') {
        res.set('Cache-Control', 'public, max-age=3600, must-revalidate');
    }
    // Don't cache dynamic content
    else {
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate, private');
    }
    next();
});

// Logging middleware
app.use(morgan('dev'));

// Enable ETag for efficient caching
app.set('etag', true);

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Layout middleware
app.use(expressLayouts);
app.set('layout', 'layout');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// Routes
const blogRoutes = require('./routes/blogRoutes');
const contactRoutes = require('./routes/contactRoutes');

// Home page route
// app.get('/', (req, res) => {
//     alert('Server is running properly');
//     res.render('home', {
//         title: 'Home',
//         path: req.url
//     });
// });
app.use((req, res, next) => {
  if (req.path === '/index.php') {
    return res.redirect(301, '/');
  }
  next();
});

app.use('/', blogRoutes);
app.use('/contact', contactRoutes);

// 404 handle
app.use((req, res) => {
    console.warn(`404 for ${req.method} ${req.url} - Host: ${req.headers.host}`);
    res.status(404).render('404', {
        title: '404 - Page Not Found',
        path: req.url
    });
});

app.use((req, res, next) => {
  if (req.url.includes('index.php')) {
    console.warn('Unexpected index.php request');
  }
  next();
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        title: 'Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});
