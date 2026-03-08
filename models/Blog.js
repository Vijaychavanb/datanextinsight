const db = require('../config/database');
const { redisClient } = require('../config/redis');
const createLogger = require('../utils/logger');
const logger = createLogger('BLOG-MODEL');
const he = require('he');

// Helper function to create excerpt from HTML description
const createExcerpt = (html, maxLength = 180) => {
    if (!html) return '';
    const plainText = he.decode(html.replace(/<[^>]*>/g, ''));
    return plainText.length > maxLength
        ? plainText.substring(0, maxLength) + '...'
        : plainText;
};

class Blog {
    static async getAll(page = 1, limit = 10, category = null) {
        try {
            const offset = (page - 1) * limit;
            let query = `
                SELECT
                    blogs.id,
                    blogs.title,
                    blogs.slug,
                    blogs.image,
                    blogs.description,
                    blogs.featured,
                    blogs.createdAt,
                    blogs.categoryId,
                    blogs.views,
                    categories.name as category,
                    categories.slug as category_slug,
                    GROUP_CONCAT(tags.name SEPARATOR ', ') as tag_names
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
                LEFT JOIN tags ON blog_tags.tag_id = tags.id
                WHERE blogs.isActive = 1
            `;

            const params = [];

            if (category) {
                query += ' AND categories.slug = ?';
                params.push(category);
            }

            query += ' GROUP BY blogs.id ORDER BY blogs.createdAt DESC LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [rows] = await db.query(query, params);
            const blogsWithExcerpt = rows.map(blog => {
                // Parse image JSON if it exists
                if (blog.image && typeof blog.image === 'string') {
                    try {
                        blog.image = JSON.parse(blog.image);
                    } catch (e) {
                        logger.warn(`Failed to parse image for blog ${blog.id}`);
                    }
                }
                return {
                    ...blog,
                    excerpt: createExcerpt(blog.description)
                };
            });
            logger.success(`Retrieved ${rows.length} blogs from database`);
            return blogsWithExcerpt;
        } catch (error) {
            logger.error(`getAll error: ${error.message}`);
            throw error;
        }
    }

    // Get total count for pagination
    static async getCount(category = null) {
        try {
            let query = `
                SELECT COUNT(DISTINCT blogs.id) as total
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.isActive = 1
            `;

            const params = [];

            if (category) {
                query += ' AND categories.slug = ?';
                params.push(category);
            }

            const [rows] = await db.query(query, params);
            return rows[0].total;
        } catch (error) {
            logger.error(`getCount error: ${error.message}`);
            throw error;
        }
    }

    // Get single blog by slug or ID
    static async getBySlug(slug) {
        try {
            const query = `
                SELECT
                    blogs.id,
                    blogs.title,
                    blogs.slug,
                    blogs.image,
                    blogs.description,
                    blogs.featured,
                    blogs.meta_description,
                    blogs.meta_keywords,
                    blogs.website,
                    blogs.views,
                    blogs.createdAt,
                    blogs.categoryId,
                    categories.name as category,
                    categories.slug as category_slug,
                    GROUP_CONCAT(tags.name SEPARATOR ', ') as tag_names
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
                LEFT JOIN tags ON blog_tags.tag_id = tags.id
                WHERE blogs.slug = ? AND blogs.isActive = 1
                GROUP BY blogs.id
                LIMIT 1
            `;

            const [rows] = await db.query(query, [slug]);
            if (rows && rows[0]) {
                // Parse image JSON if it exists
                if (rows[0].image && typeof rows[0].image === 'string') {
                    try {
                        rows[0].image = JSON.parse(rows[0].image);
                    } catch (e) {
                        logger.warn(`Image is not JSON for blog ${rows[0].id}, keeping as URL string`);
                    }
                }
                rows[0].views = await this.getViews(rows[0].id);
                logger.success(`Blog found: ${rows[0].title}`);
            }
            return rows && rows[0] ? rows[0] : null;
        } catch (error) {
            logger.error(`getBySlug error: ${error.message}`);
            throw error;
        }
    }

    // Get featured blogs
    static async getFeatured(limit = 3) {
        try {
            const query = `
                SELECT
                    blogs.id,
                    blogs.title,
                    blogs.slug,
                    blogs.image,
                    blogs.description,
                    blogs.meta_description,
                    blogs.website,
                    blogs.views,
                    blogs.createdAt,
                    categories.name as category
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.isActive = 1 AND blogs.featured = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            const [rows] = await db.query(query, [limit]);
            if (!rows || rows.length === 0) return rows;

            // Parse images and fetch tags in parallel
            await Promise.all(rows.map(async (blog) => {
                try {
                    // Parse image JSON if it exists
                    if (blog.image && typeof blog.image === 'string') {
                        blog.image = JSON.parse(blog.image);
                    }
                    // Fetch tags
                    const [tagRows] = await db.query(
                        'SELECT GROUP_CONCAT(tags.name SEPARATOR ", ") as tag_names FROM blog_tags LEFT JOIN tags ON blog_tags.tag_id = tags.id WHERE blog_tags.blog_id = ?',
                        [blog.id]
                    );
                    blog.tag_names = (tagRows && tagRows[0]) ? tagRows[0].tag_names : '';
                } catch (e) {
                    logger.warn(`Failed to fetch tags for blog ${blog.id}`);
                    blog.tag_names = '';
                }
            }));

            // Add excerpt field to each blog
            const blogsWithExcerpt = rows.map(blog => ({
                ...blog,
                excerpt: createExcerpt(blog.description)
            }));

            logger.success(`Retrieved ${rows.length} featured blogs`);
            return blogsWithExcerpt;
        } catch (error) {
            logger.error(`getFeatured error: ${error.message}`);
            throw error;
        }
    }

    // Get latest blogs
    static async getLatest(limit = 6) {
        try {
            const query = `
                SELECT
                    blogs.id,
                    blogs.title,
                    blogs.slug,
                    blogs.image,
                    blogs.description,
                    blogs.meta_description,
                    blogs.website,
                    blogs.views,
                    blogs.createdAt,
                    categories.name as category
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.isActive = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            const [rows] = await db.query(query, [limit]);
            if (!rows || rows.length === 0) return rows;
            await Promise.all(rows.map(async (blog) => {
                try {
                    // Parse image JSON if it exists
                    if (blog.image && typeof blog.image === 'string') {
                        blog.image = JSON.parse(blog.image);
                    }
                    // Fetch tags
                    const [tagRows] = await db.query(
                        'SELECT GROUP_CONCAT(tags.name SEPARATOR ", ") as tag_names FROM blog_tags LEFT JOIN tags ON blog_tags.tag_id = tags.id WHERE blog_tags.blog_id = ?',
                        [blog.id]
                    );
                    blog.tag_names = (tagRows && tagRows[0]) ? tagRows[0].tag_names : '';
                } catch (e) {
                    logger.warn(`Failed to fetch tags for blog ${blog.id}`);
                    blog.tag_names = '';
                }
            }));

            // Add excerpt field to each blog
            const blogsWithExcerpt = rows.map(blog => ({
                ...blog,
                excerpt: createExcerpt(blog.description)
            }));

            logger.success(`Retrieved ${rows.length} latest blogs`);
            return blogsWithExcerpt;
        } catch (error) {
            logger.error(`getLatest error: ${error.message}`);
            throw error;
        }
    }

    // Get related blogs by category
    static async getRelated(categoryId, excludeId, limit = 3) {
        try {
            const query = `
                SELECT
                    blogs.id,
                    blogs.title,
                    blogs.slug,
                    blogs.image,
                    blogs.description,
                    blogs.meta_description,
                    blogs.website,
                    blogs.views,
                    blogs.createdAt,
                    categories.name as category
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.categoryId = ?
                AND blogs.id != ?
                AND blogs.isActive = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            const [rows] = await db.query(query, [categoryId, excludeId, limit]);
            if (!rows || rows.length === 0) return rows;

            // Parse images and fetch tags in parallel
            await Promise.all(rows.map(async (blog) => {
                try {
                    // Parse image JSON if it exists
                    if (blog.image && typeof blog.image === 'string') {
                        blog.image = JSON.parse(blog.image);
                    }
                    // Fetch tags
                    const [tagRows] = await db.query(
                        'SELECT GROUP_CONCAT(tags.name SEPARATOR ", ") as tag_names FROM blog_tags LEFT JOIN tags ON blog_tags.tag_id = tags.id WHERE blog_tags.blog_id = ?',
                        [blog.id]
                    );
                    blog.tag_names = (tagRows && tagRows[0]) ? tagRows[0].tag_names : '';
                } catch (e) {
                    logger.warn(`Failed to fetch tags for blog ${blog.id}`);
                    blog.tag_names = '';
                }
            }));

            // Add excerpt field to each blog
            const blogsWithExcerpt = rows.map(blog => ({
                ...blog,
                excerpt: createExcerpt(blog.description)
            }));

            logger.success(`Retrieved ${rows.length} related blogs`);
            return blogsWithExcerpt;
        } catch (error) {
            logger.error(`getRelated error: ${error.message}`);
            throw error;
        }
    }

    // Search blogs
    static async search(searchTerm, searchFields = null, limit = 10) {
        try {
            if (searchFields === null) {
                const query = `
                    SELECT DISTINCT
                        blogs.*,
                        categories.name as category,
                        categories.slug as category_slug,
                        GROUP_CONCAT(tags.name SEPARATOR ', ') as tag_names
                    FROM blogs
                    LEFT JOIN categories ON blogs.categoryId = categories.id
                    LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
                    LEFT JOIN tags ON blog_tags.tag_id = tags.id
                    WHERE blogs.isActive = 1
                    AND (blogs.title LIKE ? OR blogs.description LIKE ? OR blogs.meta_description LIKE ? OR tags.name LIKE ?)
                    GROUP BY blogs.id
                    ORDER BY blogs.createdAt DESC
                    LIMIT ?
                `;

                const searchPattern = `%${searchTerm}%`;
                const [rows] = await db.query(query, [searchPattern, searchPattern, searchPattern, searchPattern, limit]);

                const blogsWithExcerpt = rows.map(blog => {
                    if (blog.image && typeof blog.image === 'string') {
                        try {
                            blog.image = JSON.parse(blog.image);
                        } catch (e) {
                            logger.warn(`Failed to parse image for blog ${blog.id}`);
                        }
                    }
                    return {
                        ...blog,
                        excerpt: createExcerpt(blog.description)
                    };
                });

                logger.success(`Found ${rows.length} blogs matching "${searchTerm}"`);
                return blogsWithExcerpt;
            }

            // Build SELECT clause based on requested fields
            const selectClauses = [];
            let needsCategory = false;

            searchFields.forEach(field => {
                if (field === 'id') selectClauses.push('blogs.id');
                else if (field === 'title') selectClauses.push('blogs.title');
                else if (field === 'slug') selectClauses.push('blogs.slug');
                else if (field === 'image') selectClauses.push('blogs.image');
                else if (field === 'category') {
                    selectClauses.push('categories.name as category');
                    needsCategory = true;
                }
                else if (field === 'description') selectClauses.push('blogs.description');
                else if (field === 'featured') selectClauses.push('blogs.featured');
                else if (field === 'createdAt') selectClauses.push('blogs.createdAt');
                else if (field === 'views') selectClauses.push('blogs.views');
                else if (field === 'categoryId') selectClauses.push('blogs.categoryId');
            });

            // Ensure id is always selected (needed for uniqueness)
            if (!selectClauses.some(c => c.includes('blogs.id'))) {
                selectClauses.unshift('blogs.id');
            }

            const selectClause = selectClauses.join(', ');

            let query = `
                SELECT DISTINCT
                    ${selectClause}
                FROM blogs
            `;

            if (needsCategory) {
                query += `LEFT JOIN categories ON blogs.categoryId = categories.id\n`;
            }

            query += `
                WHERE blogs.isActive = 1
                AND (blogs.title LIKE ? OR blogs.description LIKE ? OR blogs.meta_description LIKE ?)
                GROUP BY blogs.id
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            const searchPattern = `%${searchTerm}%`;
            const [rows] = await db.query(query, [searchPattern, searchPattern, searchPattern, limit]);

            // Parse images if present
            const processedRows = rows.map(blog => {
                if (blog.image && typeof blog.image === 'string') {
                    try {
                        blog.image = JSON.parse(blog.image);
                    } catch (e) {
                        logger.warn(`Failed to parse image for blog ${blog.id}`);
                    }
                }
                return blog;
            });

            logger.success(`Found ${rows.length} blogs matching "${searchTerm}"`);
            return processedRows;
        } catch (error) {
            logger.error(`search error: ${error.message}`);
            throw error;
        }
    }

    // Increment view count in Redis (fast, atomic)
    static async incrementViews(blogId, clientIp = null) {
        try {
            const viewKey = `blog:views:${blogId}`;

            // Optional: Prevent fake views - increment once per IP per hour
            if (clientIp) {
                const ipKey = `blog:viewed:${blogId}:${clientIp}`;
                const alreadyViewed = await redisClient.exists(ipKey);

                if (alreadyViewed) {
                    logger.info(`IP ${clientIp} already viewed blog ${blogId} in last hour`);
                    return false;
                }

                // Mark this IP as viewed
                await redisClient.setEx(ipKey, 3600, '1');
            }

            // Atomic increment in Redis
            await redisClient.incr(viewKey);

            // Set expiry to 24 hours if key doesn't exist yet
            await redisClient.expire(viewKey, 86400);

            logger.success(`Incremented Redis views for blog ${blogId}`);
            return true;
        } catch (error) {
            logger.error(`incrementViews error: ${error.message}`);
            throw error;
        }
    }

    // Get total views from Redis + Database
    static async getViews(blogId) {
        try {
            const viewKey = `blog:views:${blogId}`;

            // Get Redis views in parallel with DB query
            const [redisViews, dbResult] = await Promise.all([
                redisClient.get(viewKey),
                db.query('SELECT views FROM blogs WHERE id = ?', [blogId])
            ]);

            const dbViews = dbResult[0]?.[0]?.views || 0;
            const pendingViews = parseInt(redisViews) || 0;
            const totalViews = dbViews + pendingViews;

            logger.info(`Blog ${blogId}: DB=${dbViews}, Redis=${pendingViews}, Total=${totalViews}`);
            return totalViews;
        } catch (error) {
            logger.error(`getViews error: ${error.message}`);
            throw error;
        }
    }

    // Sync Redis view counts to MySQL (run periodically via cron/worker)
    static async syncViewsToDB() {
        try {
            logger.info('Starting views sync from Redis to MySQL...');
            const pattern = 'blog:views:*';
            let cursor = 0;
            let syncedCount = 0;

            do {
                const reply = await redisClient.scan(cursor, {
                    MATCH: pattern,
                    COUNT: 100
                });

                cursor = reply.cursor;
                const keys = reply.keys;
                for (const key of keys) {
                    try {
                        const blogId = key.split(':')[2];
                        const redisViews = await redisClient.get(key);
                        if (redisViews && parseInt(redisViews) > 0) {
                            await db.query(
                                'UPDATE blogs SET views = views + ? WHERE id = ?',
                                [parseInt(redisViews), blogId]
                            );
                            await redisClient.del(key);
                            syncedCount++;

                            logger.info(`Synced ${redisViews} views for blog ${blogId}`);
                        }
                    } catch (err) {
                        logger.error(`Error syncing key ${key}: ${err.message}`);
                    }
                }
            } while (cursor !== 0);
            logger.success(`Synced ${syncedCount} blogs views to database`);
            return syncedCount;
        } catch (error) {
            logger.error(`syncViewsToDB error: ${error.message}`);
            throw error;
        }
    }
}

module.exports = Blog;
