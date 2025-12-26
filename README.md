# DataNext Insights Blogs

A modern, SEO-friendly Node.js blogging website that displays content from MySQL database using EJS templates and Tailwind CSS.

## Features

- 🎨 Modern UI with **Tailwind CSS**
- 🔍 SEO-optimized pages with meta tags, Open Graph, and Twitter Cards
- 📊 MySQL database integration
- 🚀 Fast and lightweight
- 📱 Mobile-responsive design
- 🔗 Clean URL structure with slugs
- 📄 Pagination support
- 🏷️ Category and tag filtering
- 🔎 Search functionality
- 📈 Related posts suggestions
- 🎯 Schema.org structured data for better SEO
- 📖 **Web Stories** support with Instagram-style viewer
- ⚡ Reading progress bar
- 🔝 Scroll to top button
- 📤 Social media sharing

## Prerequisites

- Node.js (v14 or higher)
- MySQL database
- Your existing Laravel admin panel with blogs data

## Installation

1. Clone or navigate to the project directory:
```bash
cd datanextblogs
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
copy .env.example .env
```

4. Configure your `.env` file with your MySQL database credentials:
```
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_PORT=3306
```

5. Start the server:
```bash
npm run dev
```

The website will be available at `http://localhost:3000`

## Project Structure

```
datanextblogs/
├── config/
│   └── database.js          # MySQL connection configuration
├── controllers/
│   └── blogController.js    # Request handlers for blog routes
├── models/
│   ├── Blog.js             # Blog model with MySQL queries
│   └── Category.js         # Category model with MySQL queries
├── routes/
│   └── blogRoutes.js       # Application routes
├── views/
│   ├── partials/
│   │   ├── header.ejs      # Header component
│   │   ├── footer.ejs      # Footer component
│   │   └── blog-card.ejs   # Blog card component
│   ├── home.ejs            # Homepage template
│   ├── blogs.ejs           # Blog listing page
│   ├── blog-single.ejs     # Single blog page
│   ├── categories.ejs      # Categories page
│   ├── 404.ejs             # 404 error page
│   └── error.ejs           # Error page
├── public/
│   ├── css/
│   │   └── style.css       # Main stylesheet
│   ├── js/
│   │   └── main.js         # Main JavaScript file
│   └── images/             # Static images
├── utils/
│   ├── helpers.js          # Helper functions
│   └── seo.js              # SEO utilities
├── middleware/             # Custom middleware
├── .env.example            # Environment variables example
├── .gitignore             # Git ignore file
├── package.json           # Project dependencies
└── server.js              # Application entry point
```

## Database Schema

The application expects the following tables in your MySQL database:

### blogs table
- `id` - Primary key
- `title` - Blog title
- `slug` - URL-friendly slug
- `content` - Blog content (HTML)
- `excerpt` - Short description
- `featured_image` - Image URL
- `category_id` - Foreign key to categories
- `user_id` - Foreign key to users
- `status` - Publication status (published/draft)
- `is_featured` - Featured flag
- `views` - View count
- `meta_description` - SEO meta description
- `meta_keywords` - SEO keywords
- `tags` - JSON array of tags
- `created_at` - Creation timestamp
- `updated_at` - Update timestamp

### categories table
- `id` - Primary key
- `name` - Category name
- `slug` - URL-friendly slug
- `description` - Category description

### users table
- `id` - Primary key
- `name` - Author name

## SEO Features

- **Meta Tags**: Dynamic title, description, and keywords for each page
- **Open Graph**: Social media sharing optimization
- **Twitter Cards**: Enhanced Twitter sharing
- **Canonical URLs**: Prevent duplicate content issues
- **Structured Data**: JSON-LD schema for search engines
- **Sitemap**: Auto-generated XML sitemap
- **Clean URLs**: SEO-friendly URL structure
- **Mobile Responsive**: Mobile-first design
- **Fast Loading**: Optimized assets and compression

## Scripts

- `npm start` - Start the production server
- `npm run dev` - Start development server with nodemon (auto-restart)

## API Routes

- `GET /` - Homepage
- `GET /blogs` - All blog posts with pagination
- `GET /blogs?category=slug` - Filter blogs by category
- `GET /blogs?page=2` - Paginated blogs
- `GET /blog/:slug` - Single blog post
- `GET /search?q=term` - Search blogs
- `GET /categories` - All categories

## Customization

### Styling
Edit `public/css/style.css` to customize the appearance.

### Views
Modify EJS templates in the `views/` directory to change the layout and structure.

### SEO Settings
Update environment variables in `.env` file for site-wide SEO settings.

## Production Deployment

1. Set `NODE_ENV=production` in your `.env` file
2. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name datanextblogs
```

3. Set up a reverse proxy with Nginx or Apache
4. Enable HTTPS for better SEO

## License

ISC

## Author

Your Name
