const fs = require('fs').promises;
const path = require('path');
const Blog = require('../models/Blog');
const Category = require('../models/Category');

const BASE_URL = process.env.APP_URL || 'https://datanextinsights.com';
const SITEMAP_PATH = path.join(__dirname, '../public/sitemap.xml');

/**
 * Generate XML sitemap with all blogs and categories
 * Called automatically when new blog is created or updated
 */
async function generateSitemap() {
    try {
        console.log('🔄 Generating sitemap...');

        // Get all active blogs
        const blogs = await Blog.getAll(1, 10000, null); // Get all blogs without pagination

        // Get all categories
        const categories = await Category.getAll();

        // Start building XML
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:mobile="http://www.mobile.googlebot.com/schemas/mobile-markup">\n';

        // Add homepage
        xml += '  <url>\n';
        xml += `    <loc>${BASE_URL}/</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += '    <changefreq>daily</changefreq>\n';
        xml += '    <priority>1.0</priority>\n';
        xml += '  </url>\n';

        // Add static pages
        const staticPages = [
            { path: '/blogs', priority: '0.9', changefreq: 'daily' },
            { path: '/categories', priority: '0.9', changefreq: 'weekly' },
            { path: '/webstories', priority: '0.8', changefreq: 'weekly' },
            { path: '/contact', priority: '0.7', changefreq: 'monthly' }
        ];

        staticPages.forEach(page => {
            xml += '  <url>\n';
            xml += `    <loc>${BASE_URL}${page.path}</loc>\n`;
            xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
            xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
            xml += `    <priority>${page.priority}</priority>\n`;
            xml += '  </url>\n';
        });

        // Add categories
        if (categories && categories.length > 0) {
            categories.forEach(category => {
                xml += '  <url>\n';
                xml += `    <loc>${BASE_URL}/blogs?category=${encodeURIComponent(category.slug)}</loc>\n`;
                xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
                xml += '    <changefreq>weekly</changefreq>\n';
                xml += '    <priority>0.8</priority>\n';
                xml += '  </url>\n';
            });
        }

        // Add blog posts
        if (blogs && blogs.length > 0) {
            blogs.forEach(blog => {
                const lastModDate = blog.updatedAt
                    ? new Date(blog.updatedAt).toISOString().split('T')[0]
                    : new Date(blog.createdAt).toISOString().split('T')[0];

                xml += '  <url>\n';
                xml += `    <loc>${BASE_URL}/blog/${blog.slug || blog.id}</loc>\n`;
                xml += `    <lastmod>${lastModDate}</lastmod>\n`;
                xml += '    <changefreq>monthly</changefreq>\n';
                xml += '    <priority>0.7</priority>\n';
                xml += '  </url>\n';
            });
        }

        xml += '</urlset>';

        // Write sitemap to public folder
        await fs.writeFile(SITEMAP_PATH, xml, 'utf8');
        console.log('✅ Sitemap generated successfully');
        console.log(`📍 Location: ${SITEMAP_PATH}`);
        console.log(`📊 Total URLs: ${blogs.length + categories.length + staticPages.length + 1}`);

        return true;
    } catch (error) {
        console.error('❌ Error generating sitemap:', error);
        return false;
    }
}

/**
 * Generate robots.txt file
 */
async function generateRobotsTxt() {
    try {
        console.log('🔄 Generating robots.txt...');

        const robotsTxtPath = path.join(__dirname, '../public/robots.txt');
        const robotsContent = `# Robots.txt for DataNext Insights
User-agent: *
Allow: /
Allow: /blogs
Allow: /categories
Allow: /webstories
Allow: /contact
Allow: /blog/
Disallow: /admin
Disallow: /private
Disallow: /api/
Disallow: /*.json$
Disallow: /*?*sort=
Disallow: /*?*filter=

# Sitemaps
Sitemap: ${BASE_URL}/sitemap.xml

# Crawl delay
Crawl-delay: 1
`;

        await fs.writeFile(robotsTxtPath, robotsContent, 'utf8');
        console.log('✅ robots.txt generated successfully');
        return true;
    } catch (error) {
        console.error('❌ Error generating robots.txt:', error);
        return false;
    }
}

module.exports = {
    generateSitemap,
    generateRobotsTxt
};
