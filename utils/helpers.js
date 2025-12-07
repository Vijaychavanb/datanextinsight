const express = require('express');

// Middleware to generate SEO-friendly URLs
exports.generateSlug = (text) => {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/--+/g, '-')
        .trim();
};

// Middleware to calculate reading time
exports.calculateReadingTime = (content) => {
    const wordsPerMinute = 200;
    const words = content.trim().split(/\s+/).length;
    const time = Math.ceil(words / wordsPerMinute);
    return time;
};

// Middleware to format date
exports.formatDate = (date, format = 'long') => {
    const options = format === 'long'
        ? { year: 'numeric', month: 'long', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };

    return new Date(date).toLocaleDateString('en-US', options);
};

// Middleware to truncate text
exports.truncateText = (text, length = 150) => {
    if (text.length <= length) return text;
    return text.substring(0, length).trim() + '...';
};

// Middleware to strip HTML tags
exports.stripHtml = (html) => {
    return html.replace(/<[^>]*>/g, '');
};
