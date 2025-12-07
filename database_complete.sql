-- DataNext Blogs - Complete Database Setup with Sample Data
-- Run this script in phpMyAdmin or MySQL command line

-- Create database
CREATE DATABASE IF NOT EXISTS `datanext_blogs` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `datanext_blogs`;

-- =============================================
-- Table: users
-- =============================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: categories
-- =============================================
CREATE TABLE IF NOT EXISTS `categories` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: blogs
-- =============================================
CREATE TABLE IF NOT EXISTS `blogs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `excerpt` text,
  `featured_image` varchar(255),
  `category_id` bigint(20) UNSIGNED,
  `user_id` bigint(20) UNSIGNED,
  `status` enum('draft','published') DEFAULT 'published',
  `is_featured` tinyint(1) DEFAULT 0,
  `views` int(11) DEFAULT 0,
  `meta_description` text,
  `meta_keywords` text,
  `tags` json,
  `reading_time` int(11),
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `category_id` (`category_id`),
  KEY `user_id` (`user_id`),
  KEY `status` (`status`),
  CONSTRAINT `blogs_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `blogs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: webstories
-- =============================================
CREATE TABLE IF NOT EXISTS `webstories` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `excerpt` text,
  `cover_image` varchar(255),
  `featured_image` varchar(255),
  `slides` json NOT NULL,
  `category_id` bigint(20) UNSIGNED,
  `user_id` bigint(20) UNSIGNED,
  `status` enum('draft','published') DEFAULT 'published',
  `views` int(11) DEFAULT 0,
  `meta_description` text,
  `meta_keywords` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `category_id` (`category_id`),
  KEY `user_id` (`user_id`),
  KEY `status` (`status`),
  CONSTRAINT `webstories_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `webstories_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- INSERT SAMPLE DATA
-- =============================================

-- Insert Users
INSERT INTO `users` (`id`, `name`, `email`) VALUES
(1, 'John Doe', 'john@datanext.com'),
(2, 'Jane Smith', 'jane@datanext.com'),
(3, 'Mike Johnson', 'mike@datanext.com');

-- Insert Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Technology', 'technology', 'Latest technology news and updates'),
(2, 'Web Development', 'web-development', 'Web development tutorials and tips'),
(3, 'Mobile Apps', 'mobile-apps', 'Mobile application development'),
(4, 'AI & Machine Learning', 'ai-machine-learning', 'Artificial Intelligence and ML topics'),
(5, 'Design', 'design', 'UI/UX design and creative content');

-- Insert Blogs (5 dummy posts)
INSERT INTO `blogs` (`id`, `title`, `slug`, `content`, `excerpt`, `featured_image`, `category_id`, `user_id`, `status`, `is_featured`, `views`, `meta_description`, `meta_keywords`, `tags`, `reading_time`) VALUES
(1, 'Getting Started with Node.js in 2025', 'getting-started-nodejs-2025',
'<h2>Introduction to Node.js</h2>
<p>Node.js has become one of the most popular platforms for building scalable server-side applications. In this comprehensive guide, we\'ll explore everything you need to know to get started with Node.js in 2025.</p>

<h3>What is Node.js?</h3>
<p>Node.js is a JavaScript runtime built on Chrome\'s V8 JavaScript engine. It allows developers to use JavaScript for server-side scripting, enabling the creation of dynamic web applications.</p>

<h3>Why Choose Node.js?</h3>
<ul>
<li>Fast execution with V8 engine</li>
<li>Non-blocking I/O operations</li>
<li>Large ecosystem with npm</li>
<li>Perfect for real-time applications</li>
<li>Single programming language for frontend and backend</li>
</ul>

<h3>Installation</h3>
<p>To install Node.js, visit the official website and download the LTS version. Follow the installation wizard for your operating system.</p>

<h3>Your First Node.js Application</h3>
<p>Create a file called app.js and add the following code:</p>
<pre><code>const http = require(\'http\');

const server = http.createServer((req, res) => {
  res.writeHead(200, {\'Content-Type\': \'text/plain\'});
  res.end(\'Hello World!\');
});

server.listen(3000, () => {
  console.log(\'Server running on port 3000\');
});</code></pre>

<h3>Conclusion</h3>
<p>Node.js is an excellent choice for modern web development. Start building your applications today!</p>',
'Learn how to get started with Node.js in 2025. This comprehensive guide covers installation, basic concepts, and your first application.',
'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800',
1, 1, 'published', 1, 245,
'Complete guide to getting started with Node.js in 2025. Learn installation, basic concepts, and build your first application.',
'nodejs, javascript, backend, tutorial',
'["nodejs", "javascript", "backend", "tutorial", "beginners"]', 8),

(2, 'Top 10 JavaScript Frameworks for 2025', 'top-10-javascript-frameworks-2025',
'<h2>JavaScript Frameworks Overview</h2>
<p>The JavaScript ecosystem continues to evolve rapidly. Here are the top 10 frameworks you should consider for your next project in 2025.</p>

<h3>1. React</h3>
<p>React remains the most popular library for building user interfaces. Its component-based architecture and virtual DOM make it highly efficient.</p>

<h3>2. Vue.js</h3>
<p>Vue.js offers a progressive framework that\'s easy to integrate into projects. Its simplicity and flexibility make it a favorite among developers.</p>

<h3>3. Angular</h3>
<p>Angular is a complete framework backed by Google, perfect for large-scale enterprise applications.</p>

<h3>4. Next.js</h3>
<p>Next.js is the React framework for production, offering server-side rendering and static site generation out of the box.</p>

<h3>5. Svelte</h3>
<p>Svelte shifts work from the browser to the build step, resulting in highly optimized applications.</p>

<h3>6. Nuxt.js</h3>
<p>Nuxt.js is to Vue what Next.js is to React - a powerful meta-framework for building production applications.</p>

<h3>7. Express.js</h3>
<p>Express remains the de-facto standard for Node.js backend development.</p>

<h3>8. Nest.js</h3>
<p>Nest.js brings enterprise-grade architecture to Node.js applications with TypeScript support.</p>

<h3>9. Gatsby</h3>
<p>Gatsby is perfect for building blazing-fast static websites with React.</p>

<h3>10. Remix</h3>
<p>Remix is a full-stack web framework that focuses on web fundamentals and modern UX.</p>

<h3>Conclusion</h3>
<p>Choose the framework that best fits your project requirements and team expertise.</p>',
'Discover the top 10 JavaScript frameworks for 2025. Compare features, use cases, and find the perfect framework for your next project.',
'https://images.unsplash.com/photo-1619410283995-43d9134e7656?w=800',
2, 2, 'published', 1, 189,
'Explore the top 10 JavaScript frameworks for 2025 including React, Vue, Angular, and more. Find the perfect framework for your project.',
'javascript, frameworks, react, vue, angular',
'["javascript", "frameworks", "react", "vue", "angular", "comparison"]', 10),

(3, 'Building RESTful APIs with Express.js', 'building-restful-apis-express',
'<h2>Creating RESTful APIs with Express</h2>
<p>Learn how to build robust RESTful APIs using Express.js, the most popular Node.js framework.</p>

<h3>What is a RESTful API?</h3>
<p>REST (Representational State Transfer) is an architectural style for designing networked applications. RESTful APIs use HTTP requests to perform CRUD operations.</p>

<h3>Setting Up Express</h3>
<p>First, install Express in your project:</p>
<pre><code>npm install express</code></pre>

<h3>Creating Your First Route</h3>
<pre><code>const express = require(\'express\');
const app = express();

app.use(express.json());

app.get(\'/api/users\', (req, res) => {
  res.json({ message: \'Get all users\' });
});

app.listen(3000, () => {
  console.log(\'Server running on port 3000\');
});</code></pre>

<h3>CRUD Operations</h3>
<p>Implement Create, Read, Update, and Delete operations:</p>
<ul>
<li>GET - Retrieve data</li>
<li>POST - Create new data</li>
<li>PUT/PATCH - Update existing data</li>
<li>DELETE - Remove data</li>
</ul>

<h3>Best Practices</h3>
<ul>
<li>Use proper HTTP status codes</li>
<li>Implement error handling</li>
<li>Validate input data</li>
<li>Use middleware for common functionality</li>
<li>Document your API</li>
</ul>

<h3>Conclusion</h3>
<p>Express.js makes it easy to build powerful RESTful APIs. Follow these best practices for maintainable code.</p>',
'Complete guide to building RESTful APIs with Express.js. Learn routes, CRUD operations, middleware, and best practices.',
'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
2, 1, 'published', 0, 156,
'Learn how to build RESTful APIs with Express.js. Complete tutorial covering routes, CRUD operations, and best practices.',
'express, nodejs, api, rest, backend',
'["express", "nodejs", "api", "rest", "backend", "tutorial"]', 12),

(4, 'Introduction to MongoDB and Mongoose', 'introduction-mongodb-mongoose',
'<h2>Getting Started with MongoDB</h2>
<p>MongoDB is a popular NoSQL database that works perfectly with Node.js. Learn how to use it with Mongoose, an elegant MongoDB object modeling tool.</p>

<h3>Why MongoDB?</h3>
<p>MongoDB offers flexibility, scalability, and performance for modern applications:</p>
<ul>
<li>Schema-less database</li>
<li>JSON-like documents</li>
<li>Horizontal scalability</li>
<li>Rich query language</li>
<li>High performance</li>
</ul>

<h3>Installing MongoDB and Mongoose</h3>
<pre><code>npm install mongoose</code></pre>

<h3>Connecting to MongoDB</h3>
<pre><code>const mongoose = require(\'mongoose\');

mongoose.connect(\'mongodb://localhost:27017/myapp\', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const db = mongoose.connection;
db.on(\'error\', console.error);
db.once(\'open\', () => {
  console.log(\'Connected to MongoDB\');
});</code></pre>

<h3>Creating a Schema</h3>
<pre><code>const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  age: Number,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model(\'User\', userSchema);</code></pre>

<h3>CRUD Operations with Mongoose</h3>
<p>Mongoose provides a simple API for database operations:</p>
<ul>
<li>Create: User.create()</li>
<li>Read: User.find(), User.findById()</li>
<li>Update: User.updateOne(), User.findByIdAndUpdate()</li>
<li>Delete: User.deleteOne(), User.findByIdAndDelete()</li>
</ul>

<h3>Conclusion</h3>
<p>MongoDB and Mongoose provide a powerful combination for building data-driven applications.</p>',
'Learn MongoDB and Mongoose for Node.js development. Complete tutorial covering installation, schemas, models, and CRUD operations.',
'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800',
1, 3, 'published', 0, 134,
'Complete guide to MongoDB and Mongoose. Learn database setup, schemas, models, and CRUD operations for Node.js applications.',
'mongodb, mongoose, nodejs, database, nosql',
'["mongodb", "mongoose", "nodejs", "database", "nosql"]', 15),

(5, 'Modern CSS: Flexbox vs Grid Layout', 'modern-css-flexbox-vs-grid',
'<h2>Understanding Modern CSS Layouts</h2>
<p>Flexbox and CSS Grid are powerful layout systems in modern CSS. Learn when to use each one and how they work together.</p>

<h3>CSS Flexbox</h3>
<p>Flexbox is designed for one-dimensional layouts - either rows or columns. It\'s perfect for:</p>
<ul>
<li>Navigation menus</li>
<li>Card layouts</li>
<li>Centering content</li>
<li>Distributing space between items</li>
</ul>

<h3>Flexbox Example</h3>
<pre><code>.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.item {
  flex: 1;
}</code></pre>

<h3>CSS Grid</h3>
<p>CSS Grid is designed for two-dimensional layouts - both rows and columns. Perfect for:</p>
<ul>
<li>Page layouts</li>
<li>Complex grid systems</li>
<li>Magazine-style layouts</li>
<li>Dashboard interfaces</li>
</ul>

<h3>Grid Example</h3>
<pre><code>.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
}

.header {
  grid-column: 1 / -1;
}</code></pre>

<h3>When to Use What?</h3>
<p><strong>Use Flexbox when:</strong></p>
<ul>
<li>You need a one-dimensional layout</li>
<li>Content size is unknown</li>
<li>You need to align items</li>
</ul>

<p><strong>Use Grid when:</strong></p>
<ul>
<li>You need a two-dimensional layout</li>
<li>You have a consistent grid structure</li>
<li>You need precise control over placement</li>
</ul>

<h3>Using Them Together</h3>
<p>The best approach is often using both! Use Grid for the overall page layout and Flexbox for component-level layouts.</p>

<h3>Conclusion</h3>
<p>Master both Flexbox and Grid to become a CSS layout expert. They\'re complementary tools that solve different problems.</p>',
'Compare CSS Flexbox and Grid Layout. Learn when to use each layout system and how to combine them for powerful web designs.',
'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=800',
5, 2, 'published', 1, 198,
'Complete comparison of CSS Flexbox vs Grid Layout. Learn when to use each system and how to create modern web layouts.',
'css, flexbox, grid, layout, web design',
'["css", "flexbox", "grid", "layout", "web-design", "frontend"]', 9);

-- Insert Web Stories (5 dummy stories)
INSERT INTO `webstories` (`id`, `title`, `slug`, `excerpt`, `cover_image`, `featured_image`, `slides`, `category_id`, `user_id`, `status`, `views`, `meta_description`, `meta_keywords`) VALUES
(1, 'Top 5 JavaScript Tips', 'top-5-javascript-tips',
'Quick JavaScript tips every developer should know',
'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
'[
  {"image": "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=600", "title": "Use Arrow Functions", "description": "Arrow functions provide a concise syntax and lexical this binding"},
  {"image": "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600", "title": "Destructuring Assignment", "description": "Extract values from objects and arrays easily with destructuring"},
  {"image": "https://images.unsplash.com/photo-1619410283995-43d9134e7656?w=600", "title": "Template Literals", "description": "Use backticks for multi-line strings and string interpolation"},
  {"image": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600", "title": "Async/Await", "description": "Write asynchronous code that looks synchronous with async/await"},
  {"image": "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600", "title": "Spread Operator", "description": "Copy arrays and objects easily with the spread operator"}
]',
1, 1, 'published', 45, 'Top 5 JavaScript tips every developer should know', 'javascript, tips, programming'),

(2, 'Web Design Trends 2025', 'web-design-trends-2025',
'Latest web design trends you need to know',
'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
'https://images.unsplash.com/photo-507721999472-8ed4421c4af2?w=400',
'[
  {"image": "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=600", "title": "Minimalist Design", "description": "Less is more - clean layouts with plenty of white space"},
  {"image": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600", "title": "Dark Mode", "description": "Dark themes are becoming the standard for modern apps"},
  {"image": "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600", "title": "3D Elements", "description": "Add depth with 3D graphics and animations"},
  {"image": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600", "title": "Bold Typography", "description": "Make a statement with large, bold fonts"},
  {"image": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600", "title": "Micro-interactions", "description": "Delight users with small, engaging animations"}
]',
5, 2, 'published', 67, 'Discover the latest web design trends for 2025', 'design, trends, web design'),

(3, 'React Hooks Explained', 'react-hooks-explained',
'Understanding React Hooks in 5 slides',
'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
'[
  {"image": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600", "title": "What are Hooks?", "description": "Hooks let you use state and other React features without classes"},
  {"image": "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=600", "title": "useState Hook", "description": "Manage component state with the useState hook"},
  {"image": "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=600", "title": "useEffect Hook", "description": "Handle side effects like data fetching with useEffect"},
  {"image": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600", "title": "Custom Hooks", "description": "Create your own hooks to reuse stateful logic"},
  {"image": "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600", "title": "Hook Rules", "description": "Always call hooks at the top level of your function"}
]',
2, 1, 'published', 89, 'Learn React Hooks with this quick visual guide', 'react, hooks, javascript'),

(4, 'Node.js Best Practices', 'nodejs-best-practices',
'Essential Node.js best practices for developers',
'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400',
'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400',
'[
  {"image": "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=600", "title": "Use Environment Variables", "description": "Store sensitive data in .env files, never commit them"},
  {"image": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600", "title": "Error Handling", "description": "Always handle errors properly with try-catch and error middleware"},
  {"image": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600", "title": "Use Async/Await", "description": "Avoid callback hell by using async/await for cleaner code"},
  {"image": "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600", "title": "Security First", "description": "Use helmet, validate inputs, and keep dependencies updated"},
  {"image": "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=600", "title": "Monitor Performance", "description": "Use logging and monitoring tools to track application health"}
]',
1, 3, 'published', 52, 'Essential Node.js best practices every developer should follow', 'nodejs, best practices, backend'),

(5, 'CSS Grid Mastery', 'css-grid-mastery',
'Master CSS Grid layout in 5 simple steps',
'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
'[
  {"image": "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=600", "title": "Grid Container", "description": "Start with display: grid on the parent element"},
  {"image": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600", "title": "Define Columns", "description": "Use grid-template-columns to set column widths"},
  {"image": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600", "title": "Define Rows", "description": "Control row heights with grid-template-rows"},
  {"image": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600", "title": "Gap Property", "description": "Add spacing between grid items with the gap property"},
  {"image": "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600", "title": "Item Placement", "description": "Position items precisely with grid-column and grid-row"}
]',
5, 2, 'published', 73, 'Learn CSS Grid layout with this visual step-by-step guide', 'css, grid, layout, design');

-- Display success message
SELECT 'Database setup complete! Tables created and sample data inserted.' AS 'Status';
SELECT COUNT(*) AS 'Total Users' FROM users;
SELECT COUNT(*) AS 'Total Categories' FROM categories;
SELECT COUNT(*) AS 'Total Blogs' FROM blogs;
SELECT COUNT(*) AS 'Total Web Stories' FROM webstories;
