const WebStory = require('../models/WebStory');
const createLogger = require('../utils/logger');
const logger = createLogger('WEBSTORY');

// Web stories listing page
exports.getWebStories = async (req, res) => {
    try {
        logger.info('GET /webstories - Loading web stories');
        const page = parseInt(req.query.page) || 1;
        const limit = 12;

        const stories = await WebStory.getAll(page, limit);
        const totalStories = await WebStory.getCount();
        const totalPages = Math.ceil(totalStories / limit);
        logger.success(`Loaded ${stories.length} web stories for page ${page}`);

        res.render('webstories', {
            title: 'Web Stories - DataNext Insights Blogs',
            description: 'Discover engaging visual stories',
            keywords: 'web stories, visual content, stories',
            canonicalUrl: `${process.env.APP_URL}/webstories`,
            ogType: 'website',
            stories,
            currentPage: page,
            totalPages
        });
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
        logger.success(`Loaded web story: ${story.title} (${slides.length} slides)`);

        res.render('webstory-single-amp', {
            layout: false,
            story,
            title: story.meta_title || story.title,
            description: story.meta_description || 'Read this web story',
            keywords: story.meta_keywords || 'web story'
        });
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
