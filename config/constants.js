// Cache TTL (Time To Live) in seconds
const CACHE_TTL = {
  HOMEPAGE: 7200,           // 2 hours
  BLOG_LIST: 7200,          // 2 hours
  SINGLE_BLOG: 7200,        // 2 hours
  CATEGORIES: 7200,        // 2 hours
  SEARCH_RESULTS: 3600,     // 1 hour (less than blogs since searches vary)
  WEBSTORIES: 7200,         // 2 hours
  DEFAULT: 3600             // 1 hour default
};

// Cache Key Prefixes
const CACHE_KEYS = {
  HOME: 'blog:home:featured-latest',
  BLOG_ALL: 'blog:all',
  BLOG_SINGLE: 'blog:single',
  CATEGORIES: 'blog:categories:all',
  SEARCH: 'blog:search',
  WEBSTORY_ALL: 'webstory:all',
  WEBSTORY_SINGLE: 'webstory:single'
};

// Pagination limits
const PAGINATION = {
  BLOGS_PER_PAGE: 12,
  FEATURED_BLOGS: 3,
  LATEST_BLOGS: 6,
  RELATED_BLOGS: 3,
  SEARCH_LIMIT: 20,
  REALTIME_SEARCH_LIMIT: 8
};

// API Response limits
const RESPONSE_LIMITS = {
  MAX_SEARCH_RESULTS: 20,
  MAX_REALTIME_RESULTS: 8,
  MAX_RELATED_POSTS: 3
};

// HTTP Status codes (for reference)
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500
};

// Session configuration
const SESSION = {
  SECRET: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  COOKIE_MAX_AGE: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  COOKIE_SECURE: process.env.NODE_ENV === 'production',
  COOKIE_HTTP_ONLY: true
};

// Redis configuration
const REDIS = {
  HOST: process.env.REDIS_HOST || '127.0.0.1',
  PORT: process.env.REDIS_PORT || 6379,
  DB: process.env.REDIS_DB || 0,
  PASSWORD: process.env.REDIS_PASSWORD || undefined,
  ENABLED: process.env.REDIS_ENABLED === 'true',
  PREFIX: process.env.CACHE_PREFIX || 'datanext_',
  RECONNECT_MAX_RETRIES: 10,
  RECONNECT_DELAY_MS: 50
};

// SEO configuration
const SEO = {
  DEFAULT_OG_IMAGE: '/images/default-og.jpg',
  DEFAULT_AUTHOR: 'DataNext Research',
  TITLE_SUFFIX: ' - DataNext Blogs'
};

// Page Meta Information
const PAGE_META = {
  HOME: {
    title: 'DataNext Blogs - Insights on Technology, Business & Innovation',
    description: 'Discover expert insights on technology trends, business strategies, data analytics, and digital transformation. Stay ahead with DataNext Research comprehensive blog articles.',
    keywords: 'technology blogs, business insights, data analytics, digital transformation, innovation, market research, industry trends'
  },
  BLOGS: {
    title: 'All Blog Posts - DataNext Insights',
    description: 'Browse our complete collection of expert articles covering technology, business intelligence, market analysis, and industry innovations.',
    keywords: 'blog posts, articles, technology news, business analysis, market insights, industry reports'
  },
  CATEGORIES: {
    title: 'Blog Categories - DataNext Insights',
    description: 'Explore blog posts organized by category. Find articles on specific topics including technology, business, data science, and more.',
    keywords: 'blog categories, topics, technology categories, business topics, article categories'
  },
  CONTACT: {
    title: 'Contact Us - DataNext Research',
    description: 'Get in touch with DataNext Research. We are here to answer your questions about our services, research, and insights.',
    keywords: 'contact, get in touch, support, inquiries, DataNext Research contact'
  },
  WEBSTORIES: {
    title: 'Web Stories - DataNext Insights',
    description: 'Engage with our visual stories covering the latest trends in technology, business, and innovation in an immersive format.',
    keywords: 'web stories, visual content, technology stories, business stories, interactive content'
  }
};

// Date formats
const DATE_FORMATS = {
  DISPLAY: { year: 'numeric', month: 'short', day: 'numeric' },
  ISO: 'yyyy-MM-dd'
};

// Error messages
const ERRORS = {
  HOMEPAGE_LOAD: 'Failed to load homepage',
  BLOGS_LOAD: 'Failed to load blogs',
  BLOG_NOT_FOUND: '404 - Blog Not Found',
  BLOG_POST_LOAD: 'Failed to load blog post',
  CATEGORIES_LOAD: 'Failed to load categories',
  SEARCH_FAILED: 'Failed to perform search',
  DATABASE_ERROR: 'Database connection error',
  CACHE_ERROR: 'Cache operation failed'
};

module.exports = {
  CACHE_TTL,
  CACHE_KEYS,
  PAGINATION,
  RESPONSE_LIMITS,
  HTTP_STATUS,
  SESSION,
  REDIS,
  SEO,
  PAGE_META,
  DATE_FORMATS,
  ERRORS
};
