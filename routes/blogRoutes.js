const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const webstoryController = require('../controllers/webstoryController');

router.get('/', blogController.getHome);
router.get('/blogs', blogController.getAllBlogs);
router.get('/search', blogController.searchBlogs);
router.get('/api/search', blogController.realtimeSearch);
router.get('/categories', blogController.getCategories);
router.get('/webstories', webstoryController.getWebStories);
router.get('/webstories/:slug', webstoryController.getSingleWebStory);
router.get('/blog/:slug', blogController.getSingleBlog);

// Cache management endpoint - protected and not indexed by search engines
router.get('/admin/clear-cache', blogController.clearCache);

module.exports = router;

