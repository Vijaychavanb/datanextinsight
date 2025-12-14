const Blog = require('../models/Blog');
const Category = require('../models/Category');
const { generateOrganizationSchema, generateBlogPostSchema, generateWebsiteSchema, generateBreadcrumbSchema } = require('../utils/schema');

exports.getHome = async (req, res) => {
    try {
        const featuredBlogs = await Blog.getFeatured(3);
        const latestBlogs = await Blog.getLatest(6);

        const jsonLdSchema = [
            generateOrganizationSchema(),
            generateWebsiteSchema()
        ];

        res.render('home', {
            title: 'Home - DataNext Blogs',
            description: 'Welcome to DataNext Blogs - Your source for quality content',
            keywords: 'blog, technology, articles, news',
            canonicalUrl: `${process.env.APP_URL}/`,
            ogType: 'website',
            jsonLdSchema: jsonLdSchema[0], // Use first schema, or combine if needed
            featuredBlogs,
            latestBlogs
        });
    } catch (error) {
        console.error('Error in getHome:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load homepage'
        });
    }
};

exports.getAllBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12;
        const category = req.query.category || null;
        const blogs = await Blog.getAll(page, limit, category);
        const totalBlogs = await Blog.getCount(category);
        const totalPages = Math.ceil(totalBlogs / limit);
        const categories = await Category.getAll();

        res.render('blogs', {
            title: 'All Blogs - DataNext Blogs',
            description: 'Browse all our blog posts',
            keywords: 'blog posts, articles, all blogs',
            canonicalUrl: `${process.env.APP_URL}/blogs`,
            ogType: 'website',
            blogs,
            categories,
            currentPage: page,
            totalPages,
            currentCategory: category
        });
    } catch (error) {
        console.error('Error in getAllBlogs:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load blogs'
        });
    }
};

exports.getSingleBlog = async (req, res) => {
    try {
        const slug = req.params.slug;
        const blog = await Blog.getBySlug(slug);
        if (!blog) {
            return res.status(404).render('404', {
                title: '404 - Blog Not Found',
                path: req.url
            });
        }

        await Blog.incrementViews(blog.id);
        const relatedBlogs = await Blog.getRelated(blog.categoryId, blog.id, 3);
        const categories = await Category.getAll();
        let tags = [];
        if (blog.tag_names) {
            tags = blog.tag_names.split(', ').filter(tag => tag);
        }
        blog.tags = tags;
        const metaDesc = blog.meta_description || (blog.description ? blog.description.replace(/<[^>]*>/g, '').substring(0, 160) : '');

        // Generate JSON-LD schema for the blog post
        const blogUrl = `${process.env.APP_URL}/blog/${blog.slug || blog.id}`;
        const jsonLdSchema = generateBlogPostSchema(blog, blogUrl);

        // Generate breadcrumb schema
        const breadcrumbSchema = generateBreadcrumbSchema([
            { name: 'Home', url: process.env.APP_URL },
            { name: 'Blogs', url: `${process.env.APP_URL}/blogs` },
            { name: blog.category_name || 'Category', url: `${process.env.APP_URL}/blogs?category=${blog.category_slug}` },
            { name: blog.title, url: blogUrl }
        ], blogUrl);

        res.render('blog-single', {
            title: `${blog.title} - DataNext Blogs`,
            description: metaDesc,
            keywords: blog.meta_keywords || tags.join(', '),
            author: blog.website || 'DataNext Research',
            canonicalUrl: blogUrl,
            ogType: 'article',
            ogImage: blog.image || `${process.env.APP_URL}/images/default-og.jpg`,
            jsonLdSchema: jsonLdSchema, // Use blog post schema
            breadcrumbSchema: breadcrumbSchema,
            blog,
            relatedBlogs,
            categories
        });
    } catch (error) {
        console.error('Error in getSingleBlog:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load blog post'
        });
    }
};

exports.searchBlogs = async (req, res) => {
    try {
        const searchTerm = req.query.q || '';
        if (!searchTerm) {
            return res.redirect('/blogs');
        }
        const blogs = await Blog.search(searchTerm, 20);
        const categories = await Category.getAll();

        res.render('search-results', {
            title: `Search Results for "${searchTerm}" - DataNext Insights`,
            description: `Search results for ${searchTerm}`,
            keywords: 'search, blog search, ' + searchTerm,
            canonicalUrl: `${process.env.APP_URL}/search?q=${encodeURIComponent(searchTerm)}`,
            ogType: 'website',
            blogs,
            categories,
            searchTerm
        });
    } catch (error) {
        console.error('Error in searchBlogs:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to perform search'
        });
    }
};

exports.realtimeSearch = async (req, res) => {
    try {
        const searchTerm = req.query.q || '';

        if (!searchTerm || searchTerm.length < 2) {
            return res.json([]);
        }
        const blogs = await Blog.search(searchTerm, 8);
        const results = blogs.map(blog => ({
            id: blog.id,
            title: blog.title,
            slug: blog.slug,
            category: blog.category,
            image: blog.image
        }));
        res.json(results);
    } catch (error) {
        console.error('Error in realtimeSearch:', error);
        res.json([]);
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.getAll();

        res.render('categories', {
            title: 'Categories - DataNext Blogs',
            description: 'Browse blog posts by category',
            keywords: 'categories, blog categories',
            canonicalUrl: `${process.env.APP_URL}/categories`,
            ogType: 'website',
            categories
        });
    } catch (error) {
        console.error('Error in getCategories:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Failed to load categories'
        });
    }
};
