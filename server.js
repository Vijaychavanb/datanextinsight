const express = require('express');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const morgan = require('morgan');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
require('dotenv').config();

// Import Redis configuration
const { redisClient, isRedisConnected } = require('./config/redis');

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
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdn.ampproject.org", "https://www.googletagmanager.com"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            fontSrc: ["'self'", "data:", "https://cdn.ampproject.org", "https://fonts.gstatic.com"],
            connectSrc: ["'self'", "https://cdn.ampproject.org", "https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://www.google-analytics.com"],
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

// Configure session store (will be set after Redis connection)
let sessionMiddleware;

async function initializeSession() {
    if (process.env.REDIS_ENABLED === 'true' && redisClient && isRedisConnected()) {
        sessionMiddleware = session({
            store: new RedisStore({ client: redisClient }),
            secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
            resave: false,
            saveUninitialized: false,
            cookie: {
                secure: process.env.NODE_ENV === 'production',
                httpOnly: true,
                maxAge: 24 * 60 * 60 * 1000
            }
        });
        console.log('✅ Redis session store configured');
    } else {
        console.warn('⚠️ Redis disabled or unavailable - using in-memory sessions');
        sessionMiddleware = session({
            secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
            resave: false,
            saveUninitialized: false,
            cookie: {
                secure: process.env.NODE_ENV === 'production',
                httpOnly: true,
                maxAge: 24 * 60 * 60 * 1000
            }
        });
    }
    app.use(sessionMiddleware);
}

// Wait a moment for Redis to initialize, then setup session
setTimeout(initializeSession, 100);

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

    // Pre-warm cache for faster first page loads
    try {
        console.log('🔥 Pre-warming cache...');
        const Blog = require('./models/Blog');
        const Category = require('./models/Category');
        const cache = require('./utils/cache');
        const { CACHE_TTL, CACHE_KEYS, PAGINATION } = require('./config/constants');

        await cache.remember(CACHE_KEYS.HOME, CACHE_TTL.HOMEPAGE, async () => {
            const featuredBlogs = await Blog.getFeatured(PAGINATION.FEATURED_BLOGS);
            const latestBlogs = await Blog.getLatest(PAGINATION.LATEST_BLOGS);
            return { featuredBlogs, latestBlogs };
        });

        await cache.remember(CACHE_KEYS.CATEGORIES, CACHE_TTL.CATEGORIES, async () => {
            return await Category.getAll();
        });

        console.log('✅ Cache pre-warmed');
    } catch (error) {
        console.error('⚠️ Failed to pre-warm cache:', error.message);
    }
});
