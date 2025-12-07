# Web Stories Feature Documentation

## Overview
Web Stories is a visual storytelling format similar to Instagram Stories, designed to provide an immersive, full-screen, mobile-first experience.

## Features
- Instagram-style story viewer
- Full-screen immersive experience
- Auto-progress with progress bars
- Tap navigation (left/right)
- Pause on hold
- Share functionality
- SEO optimized
- Mobile responsive

## Database Structure

### Table: `webstories`
Add this table to your MySQL database:

```sql
CREATE TABLE `webstories` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `excerpt` text,
  `cover_image` varchar(255),
  `slides` json NOT NULL,
  `category_id` bigint(20) UNSIGNED,
  `user_id` bigint(20) UNSIGNED,
  `status` enum('draft','published') DEFAULT 'published',
  `views` int(11) DEFAULT 0,
  `meta_description` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
);
```

## Slides JSON Format

The `slides` column stores an array of slide objects in JSON format:

```json
[
  {
    "image": "https://example.com/images/slide1.jpg",
    "title": "Welcome to Our Story",
    "description": "This is the first slide of our web story"
  },
  {
    "image": "https://example.com/images/slide2.jpg",
    "title": "Discover More",
    "description": "Here's the second part of the story"
  },
  {
    "image": "https://example.com/images/slide3.jpg",
    "title": "Final Thoughts",
    "description": "Thank you for viewing our story"
  }
]
```

## Sample Insert Query

```sql
INSERT INTO webstories (title, slug, excerpt, cover_image, slides, category_id, user_id, status)
VALUES (
  'My First Web Story',
  'my-first-web-story',
  'An amazing visual story about technology',
  '/images/stories/cover1.jpg',
  '[
    {"image": "/images/stories/slide1.jpg", "title": "Introduction", "description": "Welcome to our story"},
    {"image": "/images/stories/slide2.jpg", "title": "The Journey", "description": "Discover amazing things"},
    {"image": "/images/stories/slide3.jpg", "title": "Conclusion", "description": "Thanks for watching"}
  ]',
  1,
  1,
  'published'
);
```

## Image Requirements

### Cover Image
- **Aspect Ratio**: 9:16 (portrait)
- **Recommended Size**: 1080x1920px
- **Format**: JPG, PNG, WebP
- **Max File Size**: 500KB (for optimal loading)

### Slide Images
- **Aspect Ratio**: 9:16 (portrait)
- **Recommended Size**: 1080x1920px
- **Format**: JPG, PNG, WebP
- **Max File Size**: 500KB per slide
- **Text Overlay**: Ensure important content is not in the top 20% or bottom 20% of the image

## Creating Web Stories in Laravel Admin

To add web story creation functionality to your Laravel admin, you can:

1. **Create a Web Story Model** (if you haven't):
```php
php artisan make:model WebStory
```

2. **Add to your admin controller**:
```php
public function store(Request $request)
{
    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'slug' => 'required|string|unique:webstories',
        'cover_image' => 'required|string',
        'slides' => 'required|json',
        'category_id' => 'nullable|exists:categories,id',
        'status' => 'required|in:draft,published'
    ]);

    WebStory::create($validated);
    return redirect()->back()->with('success', 'Web Story created!');
}
```

3. **Form structure for slides**:
```html
<!-- Use a repeater field or JSON editor -->
<div id="slides-container">
  <div class="slide-item">
    <input type="text" name="slides[0][image]" placeholder="Image URL">
    <input type="text" name="slides[0][title]" placeholder="Slide Title">
    <textarea name="slides[0][description]" placeholder="Description"></textarea>
  </div>
  <!-- Add more slides dynamically -->
</div>
```

## Routes

- **List all stories**: `/webstories`
- **Single story viewer**: `/webstory/:slug`

## SEO Best Practices

1. **Title**: Keep it under 60 characters
2. **Meta Description**: 120-155 characters
3. **Cover Image**: Use high-quality images with proper alt text
4. **Structured Data**: Automatically added with Schema.org markup
5. **Canonical URL**: Each story has a unique canonical URL
6. **Open Graph**: Optimized for social media sharing

## Performance Tips

1. **Optimize Images**: Use WebP format when possible
2. **Lazy Loading**: Images are loaded as needed
3. **CDN**: Host images on a CDN for faster loading
4. **Compression**: Compress images before upload
5. **Caching**: Browser caching is enabled for images

## Viewer Controls

- **Navigation**:
  - Tap left side: Previous slide
  - Tap right side: Next slide
  - Back button: Return to stories list

- **Progress**:
  - Auto-advances after 5 seconds per slide
  - Visual progress bar at the top

- **Interaction**:
  - Hold to pause
  - Share button in header

## Analytics (Optional)

Track web story performance:
- View count (already implemented)
- Time spent per slide
- Completion rate
- Share count

## Troubleshooting

### Stories not showing
- Check if `status = 'published'`
- Verify `slides` JSON is valid
- Ensure images are accessible

### Images not loading
- Check image URLs are correct
- Verify CORS settings if using external images
- Check image file permissions

### Slides not advancing
- Check browser console for JavaScript errors
- Verify JSON structure is correct
- Test in different browsers

## Future Enhancements

- [ ] Video slides support
- [ ] Interactive polls/quizzes
- [ ] Background music
- [ ] Swipe gestures for mobile
- [ ] Story highlights/categories
- [ ] User engagement analytics
- [ ] Story comments/reactions
