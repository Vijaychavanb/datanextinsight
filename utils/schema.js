/**
 * JSON-LD Schema Markup Generator
 * Generates structured data for Google, Bing, and other search engines
 */

const BASE_URL = process.env.APP_URL || 'https://datanextinsights.com';
const LOGO_URL = `${BASE_URL}/images/logo.png`;

/**
 * Organization schema for homepage
 * Helps Google understand your business
 */
function generateOrganizationSchema() {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        'name': 'DataNext Insights',
        'url': BASE_URL,
        'logo': LOGO_URL,
        'description': 'DataNext Insights - Market Research & Business Intelligence Reports',
        'sameAs': [
            'https://x.com/DataNextR',
            'https://www.linkedin.com/company/datanext-research-ltd',
        ],
        'contactPoint': {
            '@type': 'ContactPoint',
            'contactType': 'Customer Support',
            'url': `${BASE_URL}/contact`
        },
        'address': {
            '@type': 'PostalAddress',
            'addressCountry': 'IN'
        }
    };
}

/**
 * Blog post schema for individual blog pages
 * Increases chances of rich snippets in search results
 */
function generateBlogPostSchema(blog, url) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        'headline': blog.title,
        'description': blog.description || 'Market research and business intelligence insights',
        'image': blog.image || `${BASE_URL}/images/default-og.jpg`,
        'url': url,
        'datePublished': new Date(blog.createdAt).toISOString(),
        'dateModified': blog.updatedAt ? new Date(blog.updatedAt).toISOString() : new Date(blog.createdAt).toISOString(),
        'author': {
            '@type': 'Organization',
            'name': 'DataNext Insights',
            'url': BASE_URL
        },
        'publisher': {
            '@type': 'Organization',
            'name': 'DataNext Insights',
            'logo': {
                '@type': 'ImageObject',
                'url': LOGO_URL
            }
        },
        'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': url
        },
        'articleSection': blog.category_name || blog.category || 'Business',
        'keywords': blog.tags ? blog.tags.join(', ') : 'market research, business intelligence'
    };
}

/**
 * Breadcrumb schema for navigation
 * Improves site structure understanding and shows breadcrumbs in search results
 */
function generateBreadcrumbSchema(breadcrumbs, currentUrl) {
    const items = breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': crumb.name,
        'item': crumb.url
    }));

    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': items
    };
}

/**
 * FAQ schema for rich snippets
 * Shows FAQs as expandable items in search results
 */
function generateFAQSchema(faqs) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': faqs.map(faq => ({
            '@type': 'Question',
            'name': faq.question,
            'acceptedAnswer': {
                '@type': 'Answer',
                'text': faq.answer
            }
        }))
    };
}

/**
 * WebSite schema with search action
 * Enables sitelinks search box in Google search results
 */
function generateWebsiteSchema() {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': 'DataNext Insights',
        'url': BASE_URL,
        'description': 'Market Research & Business Intelligence Platform',
        'potentialAction': {
            '@type': 'SearchAction',
            'target': {
                '@type': 'EntryPoint',
                'urlTemplate': `${BASE_URL}/search?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
        }
    };
}

/**
 * NewsArticle schema for blog posts
 * If your blogs are news-like content
 */
function generateNewsArticleSchema(blog, url) {
    return {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        'headline': blog.title,
        'description': blog.description || 'Market research insights',
        'image': blog.image || `${BASE_URL}/images/default-og.jpg`,
        'datePublished': new Date(blog.createdAt).toISOString(),
        'dateModified': blog.updatedAt ? new Date(blog.updatedAt).toISOString() : new Date(blog.createdAt).toISOString(),
        'author': {
            '@type': 'Organization',
            'name': 'DataNext Insights'
        },
        'publisher': {
            '@type': 'Organization',
            'name': 'DataNext Insights',
            'logo': {
                '@type': 'ImageObject',
                'url': LOGO_URL
            }
        },
        'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': url
        }
    };
}

/**
 * Article schema - generic article markup
 */
function generateArticleSchema(blog, url) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': blog.title,
        'description': blog.description,
        'image': blog.image || `${BASE_URL}/images/default-og.jpg`,
        'url': url,
        'datePublished': new Date(blog.createdAt).toISOString(),
        'dateModified': blog.updatedAt ? new Date(blog.updatedAt).toISOString() : new Date(blog.createdAt).toISOString(),
        'author': {
            '@type': 'Organization',
            'name': 'DataNext Insights'
        },
        'publisher': {
            '@type': 'Organization',
            'name': 'DataNext Insights',
            'logo': {
                '@type': 'ImageObject',
                'url': LOGO_URL
            }
        }
    };
}

module.exports = {
    generateOrganizationSchema,
    generateBlogPostSchema,
    generateBreadcrumbSchema,
    generateFAQSchema,
    generateWebsiteSchema,
    generateNewsArticleSchema,
    generateArticleSchema
};
