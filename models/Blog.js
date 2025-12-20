const db = require('../config/database');
const createLogger = require('../utils/logger');
const logger = createLogger('BLOG-MODEL');

class Blog {
    // Get all blogs with pagination and filtering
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

            logger.query(query, `page=${page}, category=${category || 'all'}`);
            const [rows] = await db.query(query, params);
            logger.success(`Retrieved ${rows.length} blogs from database`);
            return rows;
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

            logger.query(query, `count category=${category || 'all'}`);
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

            logger.query(query, slug);
            const [rows] = await db.query(query, [slug]);
            if (rows && rows[0]) {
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
                    blogs.featured,
                    blogs.meta_description,
                    blogs.meta_keywords,
                    blogs.website,
                    blogs.createdAt,
                    blogs.categoryId,
                    categories.name as category,
                    categories.slug as category_slug
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.isActive = 1 AND blogs.featured = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            logger.query(query, `featured limit=${limit}`);
            const [rows] = await db.query(query, [limit]);
            if (!rows || rows.length === 0) return rows;

            // Fetch tags for all blogs in parallel
            await Promise.all(rows.map(async (blog) => {
                try {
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

            logger.success(`Retrieved ${rows.length} featured blogs`);
            return rows;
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
                    blogs.featured,
                    blogs.meta_description,
                    blogs.meta_keywords,
                    blogs.website,
                    blogs.createdAt,
                    blogs.categoryId,
                    categories.name as category,
                    categories.slug as category_slug
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.isActive = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            logger.query(query, `latest limit=${limit}`);
            const [rows] = await db.query(query, [limit]);
            if (!rows || rows.length === 0) return rows;

            // Fetch tags for all blogs in parallel
            await Promise.all(rows.map(async (blog) => {
                try {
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

            logger.success(`Retrieved ${rows.length} latest blogs`);
            return rows;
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
                    blogs.featured,
                    blogs.meta_description,
                    blogs.meta_keywords,
                    blogs.website,
                    blogs.createdAt,
                    blogs.categoryId,
                    categories.name as category,
                    categories.slug as category_slug
                FROM blogs
                LEFT JOIN categories ON blogs.categoryId = categories.id
                WHERE blogs.categoryId = ?
                AND blogs.id != ?
                AND blogs.isActive = 1
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            logger.query(query, `related categoryId=${categoryId}, excludeId=${excludeId}`);
            const [rows] = await db.query(query, [categoryId, excludeId, limit]);
            if (!rows || rows.length === 0) return rows;

            // Fetch tags for all blogs in parallel
            await Promise.all(rows.map(async (blog) => {
                try {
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

            logger.success(`Retrieved ${rows.length} related blogs`);
            return rows;
        } catch (error) {
            logger.error(`getRelated error: ${error.message}`);
            throw error;
        }
    }

    // Search blogs
    static async search(searchTerm, limit = 10) {
        try {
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

            logger.query(query, `search: "${searchTerm}"`);
            const searchPattern = `%${searchTerm}%`;
            const [rows] = await db.query(query, [searchPattern, searchPattern, searchPattern, searchPattern, limit]);
            logger.success(`Found ${rows.length} blogs matching "${searchTerm}"`);
            return rows;
        } catch (error) {
            logger.error(`search error: ${error.message}`);
            throw error;
        }
    }

    // Increment view count - Disabled: views column doesn't exist in the database
    static async incrementViews(id) {
        // This function is disabled because the 'views' column does not exist in the blogs table
        // If you want to track views, add the column first: ALTER TABLE blogs ADD COLUMN views INT DEFAULT 0;
        return true;
    }
}

module.exports = Blog;
