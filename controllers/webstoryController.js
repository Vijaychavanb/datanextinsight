const WebStory = require('../models/WebStory');

// Web stories listing page
exports.getWebStories = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;

        const stories = await WebStory.getAll(page, limit);
        const totalStories = await WebStory.getCount();
        const totalPages = Math.ceil(totalStories / limit);

        res.render('webstories', {
            title: 'Web Stories - DataNext Blogs',
            description: 'Discover engaging visual stories',
            keywords: 'web stories, visual content, stories',
            canonicalUrl: `${process.env.APP_URL}/webstories`,
            ogType: 'website',
            stories,
            currentPage: page,
            totalPages
        });
    } catch (error) {
        console.error('Error in getWebStories:', error);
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
        const story = await WebStory.getBySlug(slug);

        if (!story) {
            return res.status(404).render('404', {
                title: '404 - Story Not Found',
                path: req.url
            });
        }

        // Parse slides if stored as JSON string
        let slides = [];
        if (story.slides) {
            try {
                slides = typeof story.slides === 'string' ? JSON.parse(story.slides) : story.slides;
            } catch (e) {
                console.error('Error parsing slides JSON:', e);
                slides = [];
            }
        }

        story.slides = slides;

        // Render AMP version for better SEO
        res.render('webstory-single-amp', {
            layout: false, // Disable default layout for AMP stories
            story,
            title: story.meta_title || story.title,
            description: story.meta_description || 'Read this web story',
            keywords: story.meta_keywords || 'web story'
        });
    } catch (error) {
        console.error('Error in getSingleWebStory:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load web story'
        });
    }
};
