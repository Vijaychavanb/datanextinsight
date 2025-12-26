const db = require('../config/database');
const { redisClient } = require('../config/redis');
const createLogger = require('../utils/logger');
const logger = createLogger('WEBSTORY-MODEL');

class WebStory {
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

    // Increment view count in Redis (fast, atomic)
    static async incrementViews(storyId, clientIp = null) {
        try {
            const viewKey = `webstory:views:${storyId}`;
            if (clientIp) {
                const ipKey = `webstory:viewed:${storyId}:${clientIp}`;
                const alreadyViewed = await redisClient.exists(ipKey);

                if (alreadyViewed) {
                    logger.debug(`IP ${clientIp} already viewed webstory ${storyId} in last hour`);
                    return false;
                }
                await redisClient.setEx(ipKey, 3600, '1');
            }

            await redisClient.incr(viewKey);
            await redisClient.expire(viewKey, 86400);

            logger.success(`Incremented Redis views for webstory ${storyId}`);
            return true;
        } catch (error) {
            logger.error(`incrementViews error: ${error.message}`);
            throw error;
        }
    }

    // Get total views from Redis + Database
    static async getViews(storyId) {
        try {
            const viewKey = `webstory:views:${storyId}`;
            const [redisViews, dbResult] = await Promise.all([
                redisClient.get(viewKey),
                db.query('SELECT views FROM webstories WHERE id = ?', [storyId])
            ]);

            const dbViews = dbResult[0]?.[0]?.views || 0;
            const pendingViews = parseInt(redisViews) || 0;
            const totalViews = dbViews + pendingViews;

            logger.debug(`WebStory ${storyId}: DB=${dbViews}, Redis=${pendingViews}, Total=${totalViews}`);
            return totalViews;
        } catch (error) {
            logger.error(`getViews error: ${error.message}`);
            throw error;
        }
    }

    // Sync Redis view counts to MySQL (run periodically via cron/worker)
    static async syncViewsToDB() {
        try {
            logger.info('Starting webstories views sync from Redis to MySQL...');
            const pattern = 'webstory:views:*';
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
                        const storyId = key.split(':')[2];
                        const redisViews = await redisClient.get(key);

                        if (redisViews && parseInt(redisViews) > 0) {
                            await db.query(
                                'UPDATE webstories SET views = views + ? WHERE id = ?',
                                [parseInt(redisViews), storyId]
                            );
                            await redisClient.del(key);
                            syncedCount++;

                            logger.debug(`Synced ${redisViews} views for webstory ${storyId}`);
                        }
                    } catch (err) {
                        logger.error(`Error syncing key ${key}: ${err.message}`);
                    }
                }
            } while (cursor !== 0);

            logger.success(`Synced ${syncedCount} webstories views to database`);
            return syncedCount;
        } catch (error) {
            logger.error(`syncViewsToDB error: ${error.message}`);
            throw error;
        }
    }
}

module.exports = WebStory;
