const express = require('express');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const morgan = require('morgan');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

// Import sitemap and RSS generator
const { generateSitemap, generateRobotsTxt, generateRSSFeed, generateSitemapIndex } = require('./utils/sitemap');

console.log('Server starting soon and works...');

const app = express();
const PORT = process.env.PORT || 3000;
app.set('trust proxy', true);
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

app.use(compression({
    level: 6,
    threshold: 1024,
    filter: (req, res) => {
        if (req.path.match(/\.(png|jpg|jpeg|gif|webp)$/i)) {
            return false;
        }
        return compression.filter(req, res);
    }
}));

app.use((req, res, next) => {
    if (req.path.match(/\.(css|js|jpg|jpeg|png|gif|svg|woff|woff2|ttf|eot)$/i)) {
        res.set({
            'Cache-Control': 'public, max-age=31536000, immutable',
            'ETag': true
        });
    }
    else if (req.path.endsWith('.html') || req.path === '/') {
        res.set('Cache-Control', 'public, max-age=3600, must-revalidate');
    }
    else {
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate, private');
    }
    next();
});

// Logging middleware
app.use(morgan('dev'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);
app.set('layout', 'layout');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

const blogRoutes = require('./routes/blogRoutes');
const contactRoutes = require('./routes/contactRoutes');

app.use('/', blogRoutes);
app.use('/contact', contactRoutes);

app.use((req, res) => {
    console.warn(`404 for ${req.method} ${req.url} - Host: ${req.headers.host}`);
    res.status(404).render('404', {
        title: '404 - Page Not Found',
        path: req.url
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        title: 'Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
    });
});

app.listen(PORT, '0.0.0.0', async () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);

    // Generate sitemap, robots.txt, RSS feed, and sitemap index on server startup
    try {
        await generateSitemap();
        await generateRobotsTxt();
        await generateRSSFeed();
        await generateSitemapIndex();
        console.log('✅ SEO files ready');
    } catch (error) {
        console.error('⚠️ Failed to generate SEO files:', error);
    }
});
