/**
 * Image Optimization Utility
 * 
 * This utility provides functions to optimize images for web use.
 * It can be used to process uploaded images to reduce file size
 * while maintaining quality.
 * 
 * To use this utility:
 * 1. Install sharp: npm install sharp
 * 2. Import and use in your upload handler
 */

const fs = require('fs');
const path = require('path');

/**
 * Optimize image for web use
 * Requires 'sharp' to be installed: npm install sharp
 * 
 * @param {Buffer|string} inputImage - Image buffer or file path
 * @param {Object} options - Optimization options
 * @returns {Promise<Buffer>} - Optimized image buffer
 */
async function optimizeImage(inputImage, options = {}) {
    try {
        // Try to require sharp, but provide helpful error message if not installed
        let sharp;
        try {
            sharp = require('sharp');
        } catch (e) {
            console.error('Sharp library not found. Install it with: npm install sharp');
            return null;
        }

        const {
            maxWidth = 1000,
            maxHeight = 600,
            quality = 70,
            format = 'webp'
        } = options;

        let image = sharp(inputImage);

        // Get metadata to check dimensions
        const metadata = await image.metadata();

        // Only resize if image is larger than max dimensions
        if (metadata.width > maxWidth || metadata.height > maxHeight) {
            image = image.resize(maxWidth, maxHeight, {
                fit: 'inside',
                withoutEnlargement: true
            });
        }

        // Apply format-specific optimization
        switch (format.toLowerCase()) {
            case 'webp':
                return await image
                    .webp({ quality })
                    .toBuffer();
            case 'jpeg':
            case 'jpg':
                return await image
                    .jpeg({ quality, progressive: true })
                    .toBuffer();
            case 'png':
                return await image
                    .png({ compressionLevel: 9 })
                    .toBuffer();
            default:
                return await image.webp({ quality }).toBuffer();
        }
    } catch (error) {
        console.error('Error optimizing image:', error);
        return null;
    }
}

/**
 * Get image dimensions
 * 
 * @param {Buffer|string} inputImage - Image buffer or file path
 * @returns {Promise<Object>} - Object with width and height
 */
async function getImageDimensions(inputImage) {
    try {
        const sharp = require('sharp');
        const metadata = await sharp(inputImage).metadata();
        return {
            width: metadata.width,
            height: metadata.height,
            format: metadata.format
        };
    } catch (error) {
        console.error('Error getting image dimensions:', error);
        return null;
    }
}

/**
 * Create responsive image sizes
 * Generates multiple sizes for responsive images
 * 
 * @param {Buffer|string} inputImage - Image buffer or file path
 * @param {Array<number>} widths - Array of desired widths
 * @returns {Promise<Object>} - Object with size variants as buffers
 */
async function createResponsiveImages(inputImage, widths = [400, 800, 1200]) {
    try {
        const sharp = require('sharp');
        const variants = {};

        for (const width of widths) {
            variants[`${width}w`] = await sharp(inputImage)
                .resize(width, null, {
                    withoutEnlargement: true
                })
                .webp({ quality: 70 })
                .toBuffer();
        }

        return variants;
    } catch (error) {
        console.error('Error creating responsive images:', error);
        return null;
    }
}

module.exports = {
    optimizeImage,
    getImageDimensions,
    createResponsiveImages
};

// Example usage:
/*
const imageUtils = require('./utils/imageOptimization');

// In your upload handler:
const optimizedBuffer = await imageUtils.optimizeImage(imageBuffer, {
    maxWidth: 1000,
    maxHeight: 600,
    quality: 70,
    format: 'webp'
});

// Store optimizedBuffer in your database or file system
*/
