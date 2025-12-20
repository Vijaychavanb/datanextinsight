const Lead = require('../models/Lead');
const createLogger = require('../utils/logger');
const logger = createLogger('CONTACT');

// Pre-compile email regex for better performance
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Get contact page
exports.getContactPage = async (req, res) => {
    // Check if query parameters are provided (form submission via GET)
    if (req.query.name || req.query.email || req.query.message) {
        try {
            logger.info('GET /contact - Processing contact form submission');
            const { name, email, message } = req.query;

            // Validation
            if (!name || !email || !message) {
                logger.warn('Contact form: Missing required fields');
                return res.render('contact', {
                    title: 'Contact Us - DataNext Insights',
                    error: 'Name, Email, and Message are required fields.',
                    meta_description: 'Get in touch with DataNext Research.',
                    meta_keywords: 'contact, inquiry, support, DataNext Research'
                });
            }

            // Email validation
            if (!EMAIL_REGEX.test(email)) {
                logger.warn(`Contact form: Invalid email provided - ${email}`);
                return res.render('contact', {
                    title: 'Contact Us - DataNext Insights',
                    error: 'Please enter a valid email address.',
                    meta_description: 'Get in touch with DataNext Research.',
                    meta_keywords: 'contact, inquiry, support, DataNext Research'
                });
            }

            // Create lead
            const Lead = require('../models/Lead');
            const leadData = {
                name: name.trim(),
                email: email.trim(),
                phone: '',
                country_code: '',
                country: '',
                job_title: null,
                company: null,
                form_type: 'datanextinsight',
                industry: null,
                service: null,
                message: message.trim()
            };

            logger.info(`Creating lead from contact form: ${email}`);
            const lead = await Lead.create(leadData);
            logger.success(`Lead created successfully with ID: ${lead.id}`);

            // Render contact page with success flag
            const additionalScripts = `
                <script>
                    function showSuccessModal() {
                        const modal = document.createElement('div');
                        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn';
                        modal.id = 'successModal';
                        modal.innerHTML = \`
                            <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-sm mx-4 transform transition-all duration-300 animate-scaleIn">
                                <div class="flex justify-center mb-4">
                                    <div class="relative w-20 h-20">
                                        <div class="absolute inset-0 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full animate-pulse opacity-20"></div>
                                        <div class="absolute inset-0 flex items-center justify-center">
                                            <svg class="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                <h2 class="text-2xl font-bold text-gray-900 text-center mb-2">Thank You!</h2>
                                <p class="text-gray-600 text-center mb-2">Your message has been received successfully.</p>
                                <p class="text-sm text-gray-500 text-center mb-6">Our team will get back to you within 1 hour at your provided email address.</p>
                                <button onclick="document.getElementById('successModal').remove(); window.history.replaceState({}, document.title, window.location.pathname);" class="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-300">Got it!</button>
                            </div>
                        \`;
                        document.body.appendChild(modal);
                        setTimeout(() => {
                            const m = document.getElementById('successModal');
                            if (m) m.remove();
                        }, 5000);
                    }
                    showSuccessModal();
                </script>
            `;

            return res.render('contact', {
                title: 'Contact Us - DataNext Insights',
                success: true,
                successMessage: 'Thank you for your message! We will get back to you soon.',
                leadId: lead.id,
                additionalScripts: additionalScripts,
                meta_description: 'Get in touch with DataNext Research.',
                meta_keywords: 'contact, inquiry, support, DataNext Research'
            });
        } catch (error) {
            logger.error(`Contact form submission error: ${error.message}`);
            return res.render('contact', {
                title: 'Contact Us - DataNext Insights',
                error: 'An error occurred while submitting your message. Please try again.',
                meta_description: 'Get in touch with DataNext Research.',
                meta_keywords: 'contact, inquiry, support, DataNext Research'
            });
        }
    }

    // Render contact page normally
    logger.info('GET /contact - Loading contact form');
    res.set('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.render('contact', {
        title: 'Contact Us - DataNext Insights',
        meta_description: 'Get in touch with DataNext Research. Contact us for inquiries about our market intelligence and research services.',
        meta_keywords: 'contact, inquiry, support, DataNext Research'
    });
};

// Submit contact form (POST)
exports.submitContactForm = async (req, res) => {
    try {
        logger.info('POST /contact - Submitting contact form');
        const { name, email, message } = req.body;

        // Validation
        if (!name || !email || !message) {
            logger.warn('POST /contact - Missing required fields');
            return res.status(400).json({
                success: false,
                message: 'Name, Email, and Message are required fields.'
            });
        }

        // Email validation
        if (!EMAIL_REGEX.test(email)) {
            logger.warn(`POST /contact - Invalid email: ${email}`);
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.'
            });
        }

        // Create lead - only required fields, rest will be empty strings or null
        const leadData = {
            name: name.trim(),
            email: email.trim(),
            phone: '', // Empty string for NOT NULL field
            country_code: '', // Empty string for NOT NULL field
            country: '', // Empty string for NOT NULL field
            job_title: null,
            company: null,
            form_type: 'datanextinsight',
            industry: null,
            service: null,
            message: message.trim()
        };

        logger.info(`Creating lead via POST: ${email}`);
        const lead = await Lead.create(leadData);
        logger.success(`Lead created with ID: ${lead.id}`);

        return res.status(201).json({
            success: true,
            message: 'Thank you for your message! We will get back to you soon.',
            leadId: lead.id
        });
    } catch (error) {
        logger.error(`Contact form submission error: ${error.message}`);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while submitting your message. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get leads (admin dashboard - optional)
exports.getLeads = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 20;

        const leads = await Lead.getAll(page, limit);
        const totalLeads = await Lead.getCount();
        const totalPages = Math.ceil(totalLeads / limit);

        res.json({
            success: true,
            leads,
            pagination: {
                page,
                limit,
                total: totalLeads,
                pages: totalPages
            }
        });
    } catch (error) {
        console.error('Error fetching leads:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching leads'
        });
    }
};
