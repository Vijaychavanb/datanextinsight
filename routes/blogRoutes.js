const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const webstoryController = require('../controllers/webstoryController');

// Home page route handled in server.j
// Home page
router.get('/', blogController.getHome);

// All blogs
router.get('/blogs', blogController.getAllBlogs);

// Search
router.get('/search', blogController.searchBlogs);

// API: Real-time search
router.get('/api/search', blogController.realtimeSearch);

// Categories
router.get('/categories', blogController.getCategories);

// Web Stories
router.get('/webstories', webstoryController.getWebStories);
router.get('/webstory/:slug', webstoryController.getSingleWebStory);

// Single blog post (should be last to avoid conflicts)
router.get('/blog/:slug', blogController.getSingleBlog);

module.exports = router;
