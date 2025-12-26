// SEO Utilities

// Generate meta tags for pages
exports.generateMetaTags = (data) => {
    const {
        title = 'DataNext Insights Blogs',
        description = 'Your source for quality blog content',
        keywords = 'blog, articles, technology',
        author = 'DataNext',
        url = process.env.APP_URL,
        image = `${process.env.APP_URL}/images/default-og.jpg`,
        type = 'website'
    } = data;

    return {
        title,
        description,
        keywords,
        author,
        canonicalUrl: url,
        ogTitle: title,
        ogDescription: description,
        ogImage: image,
        ogUrl: url,
        ogType: type
    };
};

// Generate sitemap XML
exports.generateSitemap = async (blogs) => {
    const baseUrl = process.env.APP_URL;
    let xml = '<?xml version="1.0" encoding="UTF-8"?>';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

    // Add homepage
    xml += '<url>';
    xml += `<loc>${baseUrl}/</loc>`;
    xml += '<changefreq>daily</changefreq>';
    xml += '<priority>1.0</priority>';
    xml += '</url>';

    // Add blog posts
    blogs.forEach(blog => {
        xml += '<url>';
        xml += `<loc>${baseUrl}/blog/${blog.slug || blog.id}</loc>`;
        xml += `<lastmod>${new Date(blog.updated_at || blog.created_at).toISOString()}</lastmod>`;
        xml += '<changefreq>weekly</changefreq>';
        xml += '<priority>0.8</priority>';
        xml += '</url>';
    });

    xml += '</urlset>';
    return xml;
};

// Generate robots.txt
exports.generateRobotsTxt = () => {
    const baseUrl = process.env.APP_URL;
    return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml`;
};

// Generate structured data (JSON-LD)
exports.generateStructuredData = (blog) => {
    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": blog.title,
        "image": blog.featured_image || '',
        "datePublished": blog.created_at,
        "dateModified": blog.updated_at || blog.created_at,
        "author": {
            "@type": "Person",
            "name": blog.author || 'Admin'
        },
        "publisher": {
            "@type": "Organization",
            "name": "DataNext Insights Blogs",
            "logo": {
                "@type": "ImageObject",
                "url": `${process.env.APP_URL}/images/logo.png`
            }
        },
        "description": blog.excerpt || blog.meta_description || ''
    };
};
