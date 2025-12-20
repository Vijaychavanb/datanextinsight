const db = require('../config/database');
const createLogger = require('../utils/logger');
const logger = createLogger('CATEGORY-MODEL');

class Category {
    // Get all categories with counts from both blogs and webstories
    static async getAll() {
        try {
            const query = `
                SELECT
                    categories.*,
                    COUNT(DISTINCT blogs.id) as blog_count
                FROM categories
                LEFT JOIN blogs ON categories.id = blogs.categoryId
                    AND blogs.isActive = 1
                GROUP BY categories.id
                ORDER BY categories.name ASC
            `;

            logger.query(query, 'getAll categories');
            const [rows] = await db.query(query);
            logger.success(`Retrieved ${rows.length} categories`);
            return rows;
        } catch (error) {
            logger.error(`getAll error: ${error.message}`);
            throw error;
        }
    }

    // Get category by slug
    static async getBySlug(slug) {
        try {
            const query = 'SELECT * FROM categories WHERE slug = ? LIMIT 1';
            logger.query(query, slug);
            const [rows] = await db.query(query, [slug]);
            if (rows[0]) {
                logger.success(`Category found: ${rows[0].name}`);
            }
            return rows[0];
        } catch (error) {
            logger.error(`getBySlug error: ${error.message}`);
            throw error;
        }
    }

    // Get category with blogs
    static async getWithBlogs(slug, limit = 10) {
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
                INNER JOIN categories ON blogs.categoryId = categories.id
                LEFT JOIN blog_tags ON blogs.id = blog_tags.blog_id
                LEFT JOIN tags ON blog_tags.tag_id = tags.id
                WHERE categories.slug = ? AND blogs.isActive = 1
                GROUP BY blogs.id
                ORDER BY blogs.createdAt DESC
                LIMIT ?
            `;

            logger.query(query, `category slug=${slug}`);
            const [rows] = await db.query(query, [slug, limit]);
            logger.success(`Retrieved ${rows.length} blogs for category: ${slug}`);
            return rows;
        } catch (error) {
            logger.error(`getWithBlogs error: ${error.message}`);
            throw error;
        }
    }

    // Get category by ID with blog count
    static async getById(id) {
        try {
            const query = `
                SELECT
                    categories.*,
                    COUNT(DISTINCT blogs.id) as blog_count
                FROM categories
                LEFT JOIN blogs ON categories.id = blogs.categoryId
                    AND blogs.isActive = 1
                WHERE categories.id = ?
                GROUP BY categories.id
                LIMIT 1
            `;

            logger.query(query, `id=${id}`);
            const [rows] = await db.query(query, [id]);
            if (rows[0]) {
                logger.success(`Category found by ID: ${rows[0].name}`);
            }
            return rows[0];
        } catch (error) {
            logger.error(`getById error: ${error.message}`);
            throw error;
        }
    }
}

module.exports = Category;