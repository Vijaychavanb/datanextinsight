const Blog = require('../models/Blog');
const Category = require('../models/Category');
const cache = require('../utils/cache');
const { CACHE_TTL, CACHE_KEYS, PAGINATION, ERRORS, SEO } = require('../config/constants');
const { generateOrganizationSchema, generateBlogPostSchema, generateWebsiteSchema, generateBreadcrumbSchema } = require('../utils/schema');
const createLogger = require('../utils/logger');
const logger = createLogger('BLOG');

exports.getHome = async (req, res) => {
    try {
        logger.info('GET / - Loading homepage');
        const cacheKey = CACHE_KEYS.HOME;
        const TTL = CACHE_TTL.HOMEPAGE;

        // Check if data exists in cache before fetching
        const isCachedBefore = await cache.has(cacheKey);

        const data = await cache.remember(cacheKey, TTL, async () => {
            logger.debug('Fetching featured and latest blogs from database');
            const featuredBlogs = await Blog.getFeatured(PAGINATION.FEATURED_BLOGS);
            const latestBlogs = await Blog.getLatest(PAGINATION.LATEST_BLOGS);
            logger.success(`Fetched ${featuredBlogs.length} featured and ${latestBlogs.length} latest blogs`);
            return { featuredBlogs, latestBlogs };
        });

        // Check if data came from cache
        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);

        const cacheStatus = isCached && isCachedBefore ? 'REDIS' : 'DATABASE';
        logger.success(`Homepage data from ${cacheStatus}`);

        const jsonLdSchema = [
            generateOrganizationSchema(),
            generateWebsiteSchema()
        ];

        logger.success('Homepage rendered successfully');
        res.render('home', {
            title: 'Home - DataNext Blogs',
            description: 'Welcome to DataNext Blogs - Your source for quality content',
            keywords: 'blog, technology, articles, news',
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

        logger.info(`GET /blogs - Page: ${page}, Category: ${category || 'all'}`);

        // Create unique cache key for each page and category
        const cacheKey = `${CACHE_KEYS.BLOG_ALL}:page${page}:cat${category || 'all'}`;

        // Check if data exists in cache
        const isCachedBefore = await cache.has(cacheKey);

        const data = await cache.remember(cacheKey, TTL, async () => {
            logger.debug(`Fetching blogs - Page: ${page}, Limit: ${limit}`);
            const blogs = await Blog.getAll(page, limit, category);
            const totalBlogs = await Blog.getCount(category);
            const totalPages = Math.ceil(totalBlogs / limit);
            logger.success(`Fetched ${blogs.length} blogs (Total: ${totalBlogs})`);
            return { blogs, totalBlogs, totalPages };
        });

        // Set cache headers
        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);
        const cacheStatus = isCached && isCachedBefore ? 'REDIS' : 'DATABASE';
        logger.success(`Blogs page data from ${cacheStatus}`);

        // Always fetch categories fresh (they change less frequently)
        const categories = await Category.getAll();
        logger.debug(`Fetched ${categories.length} categories`);

        logger.success(`Blogs page ${page} rendered`);
        res.render('blogs', {
            title: 'All Blogs - DataNext Blogs',
            description: 'Browse all our blog posts',
            keywords: 'blog posts, articles, all blogs',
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

        logger.info(`GET /blog/${slug} - Loading single blog`);

        // Check if data exists in cache
        const isCachedBefore = await cache.has(cacheKey);

        const blogData = await cache.remember(cacheKey, TTL, async () => {
            logger.debug(`Fetching blog with slug: ${slug}`);
            const blog = await Blog.getBySlug(slug);
            if (!blog) {
                logger.warn(`Blog not found: ${slug}`);
                return null;
            }
            logger.success(`Found blog: ${blog.title}`);

            const relatedBlogs = await Blog.getRelated(blog.categoryId, blog.id, PAGINATION.RELATED_BLOGS);
            logger.debug(`Fetched ${relatedBlogs.length} related blogs`);

            let tags = [];
            if (blog.tag_names) {
                tags = blog.tag_names.split(', ').filter(tag => tag);
            }
            return { blog, relatedBlogs, tags };
        });

        if (!blogData) {
            logger.warn(`Blog not found: ${slug} - Rendering 404`);
            return res.status(404).render('404', {
                title: '404 - Blog Not Found',
                path: req.url
            });
        }

        // Set cache headers
        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);
        const cacheStatus = isCached && isCachedBefore ? 'REDIS' : 'DATABASE';
        logger.success(`Blog data from ${cacheStatus}`);

        const { blog, relatedBlogs, tags } = blogData;

        // Increment views (outside cache to update in real-time)
        await Blog.incrementViews(blog.id);
        logger.debug(`Incremented view count for: ${blog.title}`);

        const categories = await Category.getAll();
        const metaDesc = blog.meta_description || (blog.description ? blog.description.replace(/<[^>]*>/g, '').substring(0, 160) : '');

        const blogUrl = `${process.env.APP_URL}/blog/${blog.slug || blog.id}`;
        const jsonLdSchema = generateBlogPostSchema(blog, blogUrl);

        const breadcrumbSchema = generateBreadcrumbSchema([
            { name: 'Home', url: process.env.APP_URL },
            { name: 'Blogs', url: `${process.env.APP_URL}/blogs` },
            { name: blog.category_name || 'Category', url: `${process.env.APP_URL}/blogs?category=${blog.category_slug}` },
            { name: blog.title, url: blogUrl }
        ], blogUrl);

        logger.success(`Blog page rendered: ${blog.title}`);
        res.render('blog-single', {
            title: `${blog.title}${SEO.TITLE_SUFFIX}`,
            description: metaDesc,
            keywords: blog.meta_keywords || tags.join(', '),
            author: blog.website || SEO.DEFAULT_AUTHOR,
            canonicalUrl: blogUrl,
            ogType: 'article',
            ogImage: blog.image || `${process.env.APP_URL}${SEO.DEFAULT_OG_IMAGE}`,
            jsonLdSchema: jsonLdSchema,
            breadcrumbSchema: breadcrumbSchema,
            blog,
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
        logger.info(`GET /search - Query: "${searchTerm}"`);

        if (!searchTerm) {
            logger.warn('Search: Empty search term, redirecting to /blogs');
            return res.redirect('/blogs');
        }

        logger.debug(`Searching for: "${searchTerm}"`);
        const blogs = await Blog.search(searchTerm, RESPONSE_LIMITS.MAX_SEARCH_RESULTS);
        logger.success(`Found ${blogs.length} results for: "${searchTerm}"`);

        const categories = await Category.getAll();

        logger.success('Search results rendered');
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
        logger.debug(`Realtime search: "${searchTerm}"`);

        if (!searchTerm || searchTerm.length < 2) {
            logger.debug(`Search term too short: "${searchTerm}"`);
            return res.json([]);
        }

        const blogs = await Blog.search(searchTerm, RESPONSE_LIMITS.MAX_REALTIME_RESULTS);
        logger.success(`Realtime search found ${blogs.length} results for: "${searchTerm}"`);

        const results = blogs.map(blog => ({
            id: blog.id,
            title: blog.title,
            slug: blog.slug,
            category: blog.category,
            image: blog.image
        }));
        res.json(results);
    } catch (error) {
        logger.error(`realtimeSearch error: ${error.message}`);
        res.json([]);
    }
};

exports.getCategories = async (req, res) => {
    try {
        logger.info('GET /categories - Loading categories');
        const TTL = CACHE_TTL.CATEGORIES;
        const cacheKey = CACHE_KEYS.CATEGORIES;

        // Check if data exists in cache
        const isCachedBefore = await cache.has(cacheKey);

        const categories = await cache.remember(cacheKey, TTL, async () => {
            logger.debug('Fetching all categories from database');
            const cats = await Category.getAll();
            logger.success(`Fetched ${cats.length} categories`);
            return cats;
        });

        // Set cache headers
        const isCached = await cache.has(cacheKey);
        res.set('X-Cache', isCached && isCachedBefore ? 'HIT' : 'MISS');
        res.set('X-Cache-Key', cacheKey);
        const cacheStatus = isCached && isCachedBefore ? 'REDIS' : 'DATABASE';
        logger.success(`Categories data from ${cacheStatus}`);

        logger.success('Categories page rendered');
        res.render('categories', {
            title: 'Categories - DataNext Blogs',
            description: 'Browse blog posts by category',
            keywords: 'categories, blog categories',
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

/**
 * Clear all Redis cache
 * Security: Protected endpoint - not crawlable by search engines
 */
exports.clearCache = async (req, res) => {
    try {
        // Security check - optional: add API key or token verification
        const apiKey = req.query.key || req.headers['x-cache-clear-key'];
        const validKey = process.env.CACHE_CLEAR_KEY || 'datanext-cache-clear-2024';

        if (apiKey !== validKey) {
            logger.warn(`Unauthorized cache clear attempt with key: ${apiKey}`);
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: Invalid or missing cache clear key',
                timestamp: new Date().toISOString()
            });
        }

        logger.info('🗑️  Starting cache flush...');
        await cache.flush();

        logger.success('✅ Redis cache cleared successfully');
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
