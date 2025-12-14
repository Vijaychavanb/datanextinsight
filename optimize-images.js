#!/usr/bin/env node

/**
 * Image Optimization Script
 * Requires ImageMagick to be installed on the system
 * On Windows: choco install imagemagick
 * On Mac: brew install imagemagick
 * On Linux: apt-get install imagemagick
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const imagesDir = path.join(__dirname, 'public', 'images');

const images = [
    {
        name: 'blog-detail-hero.webp',
        targetQuality: 70,
        maxWidth: 1920,
        description: 'Blog detail hero background'
    },
    {
        name: 'logo.webp',
        targetQuality: 85,
        maxWidth: 300,
        description: 'Logo - displayed at 154x48'
    },
    {
        name: 'footer-logo.webp',
        targetQuality: 85,
        maxWidth: 300,
        description: 'Footer logo'
    }
];

console.log('🖼️  Starting image optimization...\n');

images.forEach(img => {
    const filePath = path.join(imagesDir, img.name);
    
    if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${img.name}`);
        return;
    }

    try {
        const stat = fs.statSync(filePath);
        const originalSize = (stat.size / 1024).toFixed(2);
        
        console.log(`📦 Optimizing: ${img.name}`);
        console.log(`   Description: ${img.description}`);
        console.log(`   Original size: ${originalSize} KiB`);
        
        // Note: This requires ImageMagick to be installed
        // For now, just provide instructions
        console.log(`   Command to optimize:`);
        console.log(`   convert ${img.name} -quality ${img.targetQuality} -resize ${img.maxWidth}x ${img.name}`);
        console.log('');
        
    } catch (error) {
        console.error(`❌ Error processing ${img.name}:`, error.message);
    }
});

console.log('\n📝 Instructions:');
console.log('1. Install ImageMagick:');
console.log('   - Windows: choco install imagemagick');
console.log('   - Mac: brew install imagemagick');
console.log('   - Linux: apt-get install imagemagick');
console.log('\n2. Run optimization commands from public/images directory');
console.log('\n3. For best results, consider using online tools or NodeJS sharp library');
console.log('   npm install sharp\n');
