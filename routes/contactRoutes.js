const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// GET contact page
router.get('/', contactController.getContactPage);

// POST contact form submission
router.post('/submit', contactController.submitContactForm);

// GET leads (optional - for admin dashboard)
router.get('/leads', contactController.getLeads);

module.exports = router;
