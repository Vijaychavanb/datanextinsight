const Blog = require('../models/Blog');
const Category = require('../models/Category');
const cache = require('../utils/cache');
const { CACHE_TTL, CACHE_KEYS, PAGINATION, ERRORS, SEO, RESPONSE_LIMITS, PAGE_META } = require('../config/constants');
const { generateOrganizationSchema, generateBlogPostSchema, generateWebsiteSchema, generateBreadcrumbSchema } = require('../utils/schema');
const createLogger = require('../utils/logger');
const logger = createLogger('BLOG');

exports.getHome = async (req, res) => {
    try {
        const cacheKey = CACHE_KEYS.HOME;
        const TTL = CACHE_TTL.HOMEPAGE;
        const isCachedBefore = await cache.has(cacheKey);

        const data = await cache.remember(cacheKey, TTL, async () => {
            const featuredBlogs = await Blog.getFeatured(PAGINATION.FEATURED_BLOGS);
            const latestBlogs = await Blog.getLatest(PAGINATION.LATEST_BLOGS);
            return { featuredBlogs, latestBlogs };
        });

        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);

        const jsonLdSchema = [
            generateOrganizationSchema(),
            generateWebsiteSchema()
        ];
        res.render('home', {
            title: PAGE_META.HOME.title,
            description: PAGE_META.HOME.description,
            keywords: PAGE_META.HOME.keywords,
            canonicalUrl: `${process.env.APP_URL}/`,
            ogType: 'website',
            jsonLdSchema: jsonLdSchema[0],
            featuredBlogs: data.featuredBlogs,
            latestBlogs: data.latestBlogs
        });
    } catch (error) {
        logger.error(`Homepage error: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: ERRORS.HOMEPAGE_LOAD
        });
    }
};

exports.getAllBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = PAGINATION.BLOGS_PER_PAGE;
        const category = req.query.category || null;
        const TTL = CACHE_TTL.BLOG_LIST;
        const cacheKey = `${CACHE_KEYS.BLOG_ALL}:page${page}:cat${category || 'all'}`;
        const isCachedBefore = await cache.has(cacheKey);

        const data = await cache.remember(cacheKey, TTL, async () => {
            const blogs = await Blog.getAll(page, limit, category);
            const totalBlogs = await Blog.getCount(category);
            const totalPages = Math.ceil(totalBlogs / limit);
            return { blogs, totalBlogs, totalPages };
        });

        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);

        const categories = await cache.remember(CACHE_KEYS.CATEGORIES, CACHE_TTL.CATEGORIES, async () => {
            return await Category.getAll();
        });
        res.render('blogs', {
            title: PAGE_META.BLOGS.title,
            description: PAGE_META.BLOGS.description,
            keywords: PAGE_META.BLOGS.keywords,
            canonicalUrl: `${process.env.APP_URL}/blogs`,
            ogType: 'website',
            blogs: data.blogs,
            categories,
            currentPage: page,
            totalPages: data.totalPages,
            currentCategory: category
        });
    } catch (error) {
        logger.error(`getAllBlogs error: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: ERRORS.BLOGS_LOAD
        });
    }
};

exports.getSingleBlog = async (req, res) => {
    try {
        const slug = req.params.slug;
        const TTL = CACHE_TTL.SINGLE_BLOG;
        const cacheKey = `${CACHE_KEYS.BLOG_SINGLE}:${slug}`;
        const isCachedBefore = await cache.has(cacheKey);

        const blogData = await cache.remember(cacheKey, TTL, async () => {
            const blog = await Blog.getBySlug(slug);
            if (!blog) {
                logger.warn(`Blog not found: ${slug}`);
                return null;
            }

            let relatedBlogs = await Blog.getRelated(blog.categoryId, blog.id, PAGINATION.RELATED_BLOGS);

            if (!relatedBlogs || relatedBlogs.length === 0) {
                relatedBlogs = await Blog.getLatest(PAGINATION.RELATED_BLOGS + 1);
                relatedBlogs = relatedBlogs.filter(b => b.id !== blog.id).slice(0, PAGINATION.RELATED_BLOGS);
            }

            let tags = [];
            if (blog.tag_names) {
                tags = blog.tag_names.split(', ').filter(tag => tag);
            }
            return { blog, relatedBlogs, tags };
        });

        if (!blogData) {
            logger.warn(`Blog not found: ${slug}`);
            return res.status(404).render('404', {
                title: '404 - Blog Not Found',
                path: req.url
            });
        }

        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);

        const { blog, relatedBlogs, tags } = blogData;

        // Increment views with IP throttling (once per IP per hour)
        const clientIp = req.ip || req.connection.remoteAddress;
        logger.info(`Incrementing views for blog ID ${blog.id} from IP ${clientIp}`);
        await Blog.incrementViews(blog.id, clientIp);

        const categories = await cache.remember(CACHE_KEYS.CATEGORIES, CACHE_TTL.CATEGORIES, async () => {
            return await Category.getAll();
        });
        const metaDesc = blog.meta_description || (blog.description ? blog.description.replace(/<[^>]*>/g, '').substring(0, 160) : '');

        const blogUrl = `${process.env.APP_URL}/blog/${blog.slug || blog.id}`;
        const jsonLdSchema = generateBlogPostSchema(blog, blogUrl);

        // Extract image URL from JSON object or use as is if string
        let ogImageUrl = blog.image;
        if (typeof blog.image === 'object' && blog.image !== null) {
            ogImageUrl = blog.image.large || blog.image.medium || blog.image.thumb;
        }

        const breadcrumbSchema = generateBreadcrumbSchema([
            { name: 'Home', url: process.env.APP_URL },
            { name: 'Blogs', url: `${process.env.APP_URL}/blogs` },
            { name: blog.category_name || 'Category', url: `${process.env.APP_URL}/blogs?category=${blog.category_slug}` },
            { name: blog.title, url: blogUrl }
        ], blogUrl);

        res.render('blog-single', {
            title: `${blog.title}${SEO.TITLE_SUFFIX}`,
            description: metaDesc,
            keywords: blog.meta_keywords || tags.join(', '),
            author: blog.website || SEO.DEFAULT_AUTHOR,
            canonicalUrl: blogUrl,
            ogType: 'article',
            ogImage: ogImageUrl || `${process.env.APP_URL}${SEO.DEFAULT_OG_IMAGE}`,
            jsonLdSchema: jsonLdSchema,
            breadcrumbSchema: breadcrumbSchema,
            blog: { ...blog, tags },
            views: blog.views || 0,
            blogUrl,
            relatedBlogs,
            categories
        });
    } catch (error) {
        logger.error(`getSingleBlog error: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: ERRORS.BLOG_POST_LOAD
        });
    }
};

exports.searchBlogs = async (req, res) => {
    try {
        const searchTerm = req.query.q || '';

        if (!searchTerm) {
            return res.redirect('/blogs');
        }

        const blogs = await Blog.search(searchTerm, null, RESPONSE_LIMITS.MAX_SEARCH_RESULTS);

        const categories = await cache.remember(CACHE_KEYS.CATEGORIES, CACHE_TTL.CATEGORIES, async () => {
            return await Category.getAll();
        });
        res.render('search-results', {
            title: `Search Results for "${searchTerm}" - DataNext Insights`,
            description: `Search results for ${searchTerm}`,
            keywords: 'search, blog search, ' + searchTerm,
            canonicalUrl: `${process.env.APP_URL}/search?q=${encodeURIComponent(searchTerm)}`,
            ogType: 'website',
            blogs,
            categories,
            searchTerm
        });
    } catch (error) {
        logger.error(`searchBlogs error: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: ERRORS.SEARCH_FAILED
        });
    }
};

exports.realtimeSearch = async (req, res) => {
    try {
        const searchTerm = req.query.q || '';

        if (!searchTerm || searchTerm.length < 2) {
            return res.json([]);
        }

        // Cache search results for 5 seconds to prevent duplicate requests
        const searchCacheKey = `search:realtime:${searchTerm.toLowerCase()}`;
        const cachedResults = await cache.get(searchCacheKey);

        if (cachedResults) {
            logger.info(`Returning cached search results for "${searchTerm}"`);
            return res.json(JSON.parse(cachedResults));
        }

        const searchFields = ['id', 'title', 'slug', 'category', 'image'];
        const blogs = await Blog.search(searchTerm, searchFields, RESPONSE_LIMITS.MAX_REALTIME_RESULTS);

        // Cache results for 5 seconds to deduplicate rapid requests
        await cache.put(searchCacheKey, JSON.stringify(blogs), 5);

        res.json(blogs);
    } catch (error) {
        logger.error(`realtimeSearch error: ${error.message}`);
        res.json([]);
    }
};

exports.getCategories = async (req, res) => {
    try {
        const TTL = CACHE_TTL.CATEGORIES;
        const cacheKey = CACHE_KEYS.CATEGORIES;
        const isCachedBefore = await cache.has(cacheKey);

        const categories = await cache.remember(cacheKey, TTL, async () => {
            return await Category.getAll();
        });

        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);
        res.render('categories', {
            title: PAGE_META.CATEGORIES.title,
            description: PAGE_META.CATEGORIES.description,
            keywords: PAGE_META.CATEGORIES.keywords,
            canonicalUrl: `${process.env.APP_URL}/categories`,
            ogType: 'website',
            categories
        });
    } catch (error) {
        logger.error(`getCategories error: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: ERRORS.CATEGORIES_LOAD
        });
    }
};

exports.clearCache = async (req, res) => {
    try {
        const apiKey = req.query.key || req.headers['x-cache-clear-key'];
        const validKey = process.env.CACHE_CLEAR_KEY || 'datanext-cache-clear-2024';

        if (apiKey !== validKey) {
            logger.warn(`Unauthorized cache clear attempt`);
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: Invalid or missing cache clear key',
                timestamp: new Date().toISOString()
            });
        }

        await cache.flush();
        res.status(200).json({
            success: true,
            message: 'Redis cache cleared successfully',
            timestamp: new Date().toISOString(),
            action: 'FLUSHALL'
        });
    } catch (error) {
        logger.error(`clearCache error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Failed to clear cache',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
};

// Sync Redis views to database
exports.syncViews = async (req, res) => {
    try {
        logger.info('🔄 View sync request received');

        const Blog = require('../models/Blog');
        const WebStory = require('../models/WebStory');

        const [blogSynced, webstorySynced] = await Promise.all([
            Blog.syncViewsToDB(),
            WebStory.syncViewsToDB()
        ]);

        res.status(200).json({
            success: true,
            message: 'Views synced successfully',
            blogs: blogSynced,
            webstories: webstorySynced,
            total: blogSynced + webstorySynced,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`syncViews error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Failed to sync views',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
};

// Warm up cache
exports.warmCache = async (req, res) => {
    try {
        logger.info('🔥 Cache warm-up request received');

        const { CACHE_TTL, CACHE_KEYS, PAGINATION } = require('../config/constants');

        await cache.remember(CACHE_KEYS.HOME, CACHE_TTL.HOMEPAGE, async () => {
            const featuredBlogs = await Blog.getFeatured(PAGINATION.FEATURED_BLOGS);
            const latestBlogs = await Blog.getLatest(PAGINATION.LATEST_BLOGS);
            return { featuredBlogs, latestBlogs };
        });

        await cache.remember(CACHE_KEYS.CATEGORIES, CACHE_TTL.CATEGORIES, async () => {
            return await Category.getAll();
        });

        logger.success('✅ Cache warmed up successfully');

        res.status(200).json({
            success: true,
            message: 'Cache warmed up successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`warmCache error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Failed to warm cache',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
};
