const fs = require('fs').promises;
const path = require('path');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Webstory = require('../models/WebStory');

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
        const webstories = await Webstory.getAll();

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
        // add web stories
        webstories.forEach(story => {
            const lastModDate = story.updatedAt
                ? new Date(story.updatedAt).toISOString().split('T')[0]
                : new Date(story.createdAt).toISOString().split('T')[0];
            xml += '  <url>\n';
            xml += `    <loc>${BASE_URL}/webstories/${story.slug || story.id}</loc>\n`;
            xml += `    <lastmod>${lastModDate}</lastmod>\n`;
            xml += '    <changefreq>weekly</changefreq>\n';
            xml += '    <priority>0.8</priority>\n';
            xml += '  </url>\n';
        });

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

/**
 * Generate RSS feed with latest blog posts
 */
async function generateRSSFeed() {
    try {
        console.log('🔄 Generating RSS feed...');

        // Get latest blogs (limit to 50 for RSS)
        const blogs = await Blog.getAll(1, 50, null);

        // Start building RSS
        let rss = '<?xml version="1.0" encoding="UTF-8"?>\n';
        rss += '<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">\n';
        rss += '  <channel>\n';
        rss += '    <title>DataNext Insights - Market Research &amp; Business Intelligence</title>\n';
        rss += `    <link>${BASE_URL}</link>\n`;
        rss += '    <description>Latest market research reports, industry analysis, and business intelligence from DataNext Insights</description>\n';
        rss += `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n`;
        rss += `    <language>en-us</language>\n`;
        rss += `    <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />\n`;
        rss += `    <image>\n`;
        rss += `      <title>DataNext Insights</title>\n`;
        rss += `      <url>${BASE_URL}/images/logo.png</url>\n`;
        rss += `      <link>${BASE_URL}</link>\n`;
        rss += `    </image>\n`;

        // Add blog posts to RSS
        if (blogs && blogs.length > 0) {
            blogs.forEach(blog => {
                const pubDate = blog.createdAt
                    ? new Date(blog.createdAt).toUTCString()
                    : new Date().toUTCString();

                // Escape special XML characters
                const title = (blog.title || '').replace(/[<>&'"]/g, (char) => {
                    const escaped = {
                        '<': '&lt;',
                        '>': '&gt;',
                        '&': '&amp;',
                        "'": '&apos;',
                        '"': '&quot;'
                    };
                    return escaped[char] || char;
                });

                const description = (blog.description || blog.content || '').replace(/[<>&'"]/g, (char) => {
                    const escaped = {
                        '<': '&lt;',
                        '>': '&gt;',
                        '&': '&amp;',
                        "'": '&apos;',
                        '"': '&quot;'
                    };
                    return escaped[char] || char;
                }).substring(0, 300); // Limit description to 300 chars

                const link = `${BASE_URL}/blog/${blog.slug || blog.id}`;
                const author = blog.author || 'DataNext Insights';
                const category = blog.category_name || blog.category || 'General';

                rss += '    <item>\n';
                rss += `      <title>${title}</title>\n`;
                rss += `      <link>${link}</link>\n`;
                rss += `      <guid isPermaLink="true">${link}</guid>\n`;
                rss += `      <pubDate>${pubDate}</pubDate>\n`;
                rss += `      <author>${author}</author>\n`;
                rss += `      <category>${category}</category>\n`;
                rss += `      <description>${description}</description>\n`;
                if (blog.image) {
                    rss += `      <enclosure url="${blog.image}" type="image/webp" />\n`;
                }
                rss += '    </item>\n';
            });
        }

        rss += '  </channel>\n';
        rss += '</rss>';

        // Write RSS to public folder
        const rssPath = path.join(__dirname, '../public/rss.xml');
        await fs.writeFile(rssPath, rss, 'utf8');
        console.log('✅ RSS feed generated successfully');
        console.log(`📍 Location: ${rssPath}`);
        console.log(`📰 Total items: ${blogs ? blogs.length : 0}`);

        return true;
    } catch (error) {
        console.error('❌ Error generating RSS feed:', error);
        return false;
    }
}

/**
 * Generate sitemap index for large sites (50k+ URLs)
 * Automatically splits sitemaps when blog count exceeds threshold
 */
async function generateSitemapIndex() {
    try {
        console.log('🔄 Generating sitemap index...');

        const blogs = await Blog.getAll(1, 10000, null);
        const categories = await Category.getAll();
        const webstories = await Webstory.getAll();
        // If less than 45,000 URLs, no need for index
        const totalEstimated = blogs.length + categories.length + webstories.length; // 10 for static pages
        if (totalEstimated < 45000) {
            console.log('📊 URL count under 45k threshold, using single sitemap');
            return false;
        }

        // For very large sites, create multiple sitemaps
        const urlsPerSitemap = 45000;
        const blogsPerSitemap = urlsPerSitemap - 20; // Reserve space for categories and static pages

        let indexXml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        indexXml += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

        // Main sitemap with static pages and categories
        indexXml += '  <sitemap>\n';
        indexXml += `    <loc>${BASE_URL}/sitemap.xml</loc>\n`;
        indexXml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
        indexXml += '  </sitemap>\n';

        // Additional sitemaps for blog posts
        if (blogs.length > blogsPerSitemap) {
            const sitemapCount = Math.ceil(blogs.length / blogsPerSitemap);
            for (let i = 1; i < sitemapCount; i++) {
                indexXml += '  <sitemap>\n';
                indexXml += `    <loc>${BASE_URL}/sitemap-blogs-${i}.xml</loc>\n`;
                indexXml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
                indexXml += '  </sitemap>\n';
            }
        }

        indexXml += '</sitemapindex>';

        const indexPath = path.join(__dirname, '../public/sitemap-index.xml');
        await fs.writeFile(indexPath, indexXml, 'utf8');
        console.log('✅ Sitemap index generated successfully');
        console.log(`📍 Location: ${indexPath}`);

        return true;
    } catch (error) {
        console.error('❌ Error generating sitemap index:', error);
        return false;
    }
}

module.exports = {
    generateSitemap,
    generateRobotsTxt,
    generateRSSFeed,
    generateSitemapIndex
};
