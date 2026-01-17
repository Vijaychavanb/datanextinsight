const WebStory = require('../models/WebStory');
const createLogger = require('../utils/logger');
const cache = require('../utils/cache');
const logger = createLogger('WEBSTORY');
const { CACHE_TTL, CACHE_KEYS, PAGINATION, PAGE_META } = require('../config/constants');

exports.getWebStories = async (req, res) => {
    try {
        logger.info('GET /webstories - Loading web stories');
        const page = parseInt(req.query.page) || 1;
        const limit = PAGINATION.WEBSTORIES_PER_PAGE;
        const cacheKey = CACHE_KEYS.WEBSTORY_ALL.replace('${page}', page);

        const cachedData = await cache.get(cacheKey);
        if (cachedData) {
            logger.success(`Cache HIT: Returning web stories for page ${page} from cache`);
            return res.render('webstories', cachedData);
        }

        const stories = await WebStory.getAll(page, limit);
        const totalStories = await WebStory.getCount();
        const totalPages = Math.ceil(totalStories / limit);
        logger.success(`Loaded ${stories.length} web stories for page ${page}`);

        const renderData = {
            title: PAGE_META.WEBSTORIES.title,
            description: PAGE_META.WEBSTORIES.description,
            keywords: PAGE_META.WEBSTORIES.keywords,
            canonicalUrl: `${process.env.APP_URL}/webstories`,
            ogType: 'website',
            stories,
            currentPage: page,
            totalPages
        };

        await cache.put(cacheKey, renderData, CACHE_TTL.WEBSTORIES);
        logger.info(`Cache SET: Cached web stories for page ${page}`);
        res.render('webstories', renderData);
    } catch (error) {
        logger.error(`Error loading web stories: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load web stories'
        });
    }
};

// Single web story page
exports.getSingleWebStory = async (req, res) => {
    try {
        const slug = req.params.slug;
        logger.info(`GET /webstories/${slug} - Loading single web story`);
        const cacheKey = CACHE_KEYS.WEBSTORY_SINGLE.replace('${slug}', slug);
        const cachedStory = await cache.get(cacheKey);
        if (cachedStory) {
            logger.success(`Cache HIT: Returning web story ${slug} from cache`);
            return res.render('webstory-single-amp', cachedStory);
        }

        const story = await WebStory.getBySlug(slug);
        if (!story) {
            logger.warn(`Web story not found: ${slug}`);
            return res.status(404).render('404', {
                title: '404 - Story Not Found',
                path: req.url
            });
        }

        const clientIp = req.ip || req.connection.remoteAddress;
        logger.info(`Incrementing views for web story ID ${story.id} from IP ${clientIp}`);
        await WebStory.incrementViews(story.id, clientIp);

        let slides = [];
        if (story.slides) {
            try {
                slides = typeof story.slides === 'string' ? JSON.parse(story.slides) : story.slides;
            } catch (e) {
                logger.error(`Error parsing slides JSON for ${slug}: ${e.message}`);
                slides = [];
            }
        }

        story.slides = slides;
        story.isoCreatedAt = new Date(story.createdAt).toISOString();
        story.isoUpdatedAt = new Date(story.updatedAt || story.createdAt).toISOString();
        logger.success(`Loaded web story: ${story.title} (${slides.length} slides)`);

        const renderData = {
            layout: false,
            story,
            title: story.meta_title || story.title,
            description: story.meta_description || 'Read this web story',
            keywords: story.meta_keywords || 'web story'
        };

        await cache.put(cacheKey, renderData, CACHE_TTL.WEBSTORIES);
        logger.info(`Cache SET: Cached web story ${slug}`);
        res.render('webstory-single-amp', renderData);
    } catch (error) {
        logger.error(`Error loading web story: ${error.message}`);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load web story'
        });
    }
};

// Sync webstory views to database
exports.syncViews = async (req, res) => {
    try {
        logger.info('🔄 WebStory view sync request received');

        const syncedCount = await WebStory.syncViewsToDB();

        res.status(200).json({
            success: true,
            message: 'WebStory views synced successfully',
            synced: syncedCount,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`syncViews error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Failed to sync webstory views',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
};
