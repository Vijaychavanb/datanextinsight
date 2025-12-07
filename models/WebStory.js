const db = require('../config/database');

class WebStory {
    // Get all web stories with pagination
    static async getAll(page = 1, limit = 12) {
        const offset = (page - 1) * limit;
        const query = `
            SELECT
                webstories.id,
                webstories.reportId,
                webstories.categoryId,
                webstories.blogId,
                webstories.title,
                webstories.slug,
                webstories.slides,
                webstories.meta_title,
                webstories.meta_description,
                webstories.meta_keywords,
                webstories.isActive,
                webstories.published_at,
                webstories.createdAt,
                webstories.updatedAt,
                categories.name as category,
                categories.slug as category_slug
            FROM webstories
            LEFT JOIN categories ON webstories.categoryId = categories.id
            WHERE webstories.isActive = 1
            ORDER BY webstories.published_at DESC
            LIMIT ? OFFSET ?
        `;

        const [rows] = await db.query(query, [limit, offset]);
        return rows;
    }

    // Get total count for pagination
    static async getCount() {
        const query = `
            SELECT COUNT(*) as total
            FROM webstories
            WHERE isActive = 1
        `;

        const [rows] = await db.query(query);
        return rows[0].total;
    }

    // Get single web story by slug or ID
    static async getBySlug(slug) {
        const query = `
            SELECT
                webstories.id,
                webstories.reportId,
                webstories.categoryId,
                webstories.blogId,
                webstories.title,
                webstories.slug,
                webstories.slides,
                webstories.meta_title,
                webstories.meta_description,
                webstories.meta_keywords,
                webstories.isActive,
                webstories.published_at,
                webstories.createdAt,
                webstories.updatedAt,
                categories.name as category,
                categories.slug as category_slug
            FROM webstories
            LEFT JOIN categories ON webstories.categoryId = categories.id
            WHERE (webstories.slug = ? OR webstories.id = ?) AND webstories.isActive = 1
            LIMIT 1
        `;

        const [rows] = await db.query(query, [slug, slug]);
        return rows[0];
    }

    // Get web stories by category
    static async getByCategory(categoryId, limit = 12) {
        const query = `
            SELECT
                webstories.id,
                webstories.reportId,
                webstories.categoryId,
                webstories.blogId,
                webstories.title,
                webstories.slug,
                webstories.slides,
                webstories.meta_title,
                webstories.meta_description,
                webstories.meta_keywords,
                webstories.isActive,
                webstories.published_at,
                webstories.createdAt,
                webstories.updatedAt,
                categories.name as category,
                categories.slug as category_slug
            FROM webstories
            LEFT JOIN categories ON webstories.categoryId = categories.id
            WHERE webstories.categoryId = ? AND webstories.isActive = 1
            ORDER BY webstories.published_at DESC
            LIMIT ?
        `;

        const [rows] = await db.query(query, [categoryId, limit]);
        return rows;
    }
}

module.exports = WebStory;
