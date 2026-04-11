# Blog Cover Image Generator Agent

A custom Copilot agent that generates professional blog cover images for "Top 10" company articles with AI-powered parsing and automatic image creation.

---

## 🎯 Agent Purpose

Generate stunning, professional blog cover images by simply describing your article:
- **Input**: Article title + company names
- **Output**: 1600x900px PNG cover image with logos and design
- **Design**: Professional tech-themed gradient background with circuit patterns

---

## 🚀 How to Use

### Basic Usage
Simply chat with the agent and describe your blog cover needs:

```
"I need a cover for Top 10 AI Companies 2026 with OpenAI, Google, and Anthropic"
```

The agent will:
1. **Parse** your request automatically
2. **Extract** title and company names
3. **Generate** a professional cover image
4. **Save** to `/public/blog-covers/`
5. **Return** the image URL

### Natural Language Examples

#### Example 1: Simple Format
```
"Top 10 AI Companies with OpenAI, Anthropic, Google"
```
→ Generates cover with title "Top 10 AI Companies" and three company logos

#### Example 2: Detailed Format
```
"Create a blog cover for: Top 10 Fintech Companies Transforming Finance
Companies: Stripe, Square, PayPal, Wise, Revolut"
```
→ Multi-line title, 5 company logos

#### Example 3: Theme Specific
```
"Generate cover with AI theme: Top 10 European AI Companies
Featured companies: Mistral, DeepMind, Aleph Alpha, Stability AI"
```
→ AI theme colors (light blue gradient)

#### Example 4: Minimal Format
```
"Cover: Biotech Leaders - Moderna, Pfizer, Vertex, Regeneron"
```
→ Auto-detects biotech theme from title

---

## 🎨 Available Themes

The agent automatically detects themes from your title keywords:

| Theme | Keywords | Colors |
|-------|----------|--------|
| **AI** | ai, artificial, machine learning | Light blue gradient |
| **Tech** | tech, technology, software | Light blue gradient |
| **Fintech** | fintech, finance, banking | Light financial blue |
| **Biotech** | biotech, healthcare, medical | Light purple |
| **Cloud** | cloud, infrastructure, web | Light cyan |
| **Green** | green, sustainability, energy | Light green |
| **Dark** | premium, exclusive | Light gray |

**Auto-Detection**: The agent analyzes your title and picks the best matching theme automatically.

---

## 📋 What Gets Generated

### Image Specifications
- **Dimensions**: 1600x900 pixels (perfect for blogs)
- **Format**: PNG (transparent background support)
- **Quality**: High-resolution, professional quality

### Design Elements
✅ **Dark gradient background** - Professional tech aesthetic
✅ **Circuit board pattern** - Subtle overlay with lines and dots
✅ **Large white title** - Clear, readable, centered
✅ **Company logos** - Automatically downloaded from Clearbit API
✅ **Fallback names** - Company names shown if logos unavailable
✅ **Decorative corners** - Diagonal circuit elements for visual appeal

### Output Files
- **Location**: `/public/blog-covers/`
- **Naming**: `{title-slugified}.png`
- **URL**: `http://localhost:3000/blog-covers/{filename}`

---

## 🔄 Agent Workflow

```
User Input
    ↓
Agent parses title + companies
    ↓
Validates input (requires title & ≥1 company)
    ↓
Auto-detects theme from keywords
    ↓
Downloads company logos from Clearbit API
    ↓
Initializes image with gradient & circuit pattern
    ↓
Renders title text (uppercase, white, centered)
    ↓
Composites company logos at bottom
    ↓
(Fallback: Shows company names if logos fail)
    ↓
Saves PNG to /public/blog-covers/
    ↓
Returns image URL & details
```

---

## 📝 Request Formats Supported

### Format 1: Natural Description
```
"Top 10 AI Companies with OpenAI, Google, Anthropic"
```

### Format 2: Structured
```
"Title: Top 10 Fintech Companies | Companies: Stripe, Square, PayPal"
```

### Format 3: Detailed
```
"Create a cover for:
Title: Top 10 European AI Leaders Transforming Industries
Companies: Mistral, DeepMind, Aleph Alpha, Stability AI, Biontech"
```

### Format 4: With Theme
```
"Theme: Biotech | Title: Top Healthcare Companies | Companies: Moderna, Pfizer, J&J"
```

---

## ✨ Agent Capabilities

### Parsing & Extraction
- ✅ Natural language title detection
- ✅ Company name extraction from text
- ✅ Multiple format support
- ✅ Smart company name cleanup

### Image Generation
- ✅ Gradient background selection based on theme
- ✅ Circuit pattern overlay (tech aesthetic)
- ✅ Professional typography (large white text)
- ✅ Logo fetching and composition
- ✅ Aspect ratio handling for logos

### Intelligence Features
- ✅ Keyword-based theme detection
- ✅ Automatic domain estimation for companies
- ✅ Graceful fallback if logos unavailable
- ✅ Input validation and error handling
- ✅ Conversation history tracking

---

## 🎯 Example Conversations

### Conversation 1: Simple Request
```
User: "Cover for Top 10 AI Companies 2026 with OpenAI, Anthropic, Google"
Agent: ✓ Successfully parsed!
  Title: Top 10 AI Companies 2026
  Companies: OpenAI, Anthropic, Google
  Theme: AI (auto-detected)

User: "generate"
Agent: ✓ Cover generated!
  URL: http://localhost:3000/blog-covers/top-10-ai-companies-2026.png
```

### Conversation 2: Multiple Companies
```
User: "Top 10 Fintech: Stripe, Square, PayPal, Wise, Revolut, Checkout, n26, Chime, Robinhood, Ripple"
Agent: ✓ Parsed 10 companies
  Theme: Fintech (financial blue gradient)

User: "go"
Agent: ✓ Generated with all 10 logos!
```

### Conversation 3: Detailed Request
```
User: "Title: Top Biotech Companies in 2026
Companies: Moderna, Pfizer, Vertex, Regeneron, Sangamo, CRISPR, Editas, Invitae"
Agent: ✓ Ready to generate
  Theme: Biotech (purple gradient)
  Style: Professional tech aesthetic

User: "create"
Agent: ✓ Cover created successfully!
```

---

## 🔧 Technical Specifications

### Dependencies
- **Jimp** v0.22.10 - Image processing (pure JavaScript, no compilation)
- **Axios** v1.13.2 - HTTP client for logo downloads
- **Express.js** - Web server integration

### APIs Used
- **Clearbit Logo API** - Company logo fetching
  - Endpoint: `https://logo.clearbit.com/{domain}?size=300`
  - Format: PNG files
  - Fallback: Company names displayed if unavailable

### Processing
- Logo Download: Up to 5 seconds timeout per logo
- Retry Logic: 4 attempts with exponential backoff
- Image Generation: 2-5 seconds per cover
- Caching: In-memory logo cache to reduce API calls

---

## 📊 API Response Format

```json
{
  "success": true,
  "filename": "top-10-ai-companies-2026.png",
  "path": "/absolute/path/to/public/blog-covers/top-10-ai-companies-2026.png",
  "url": "/blog-covers/top-10-ai-companies-2026.png",
  "title": "Top 10 AI Companies 2026",
  "theme": "ai",
  "companiesCount": 3,
  "logosDownloaded": 3,
  "generatedAt": "2026-03-08T10:30:00Z"
}
```

---

## 🎨 Design Features

### Background
- **Type**: Gradient (top-left to bottom-right)
- **Colors**: Theme-specific light gradients
- **Effect**: Professional, modern appearance

### Circuit Pattern
- **Lines**: Semi-transparent horizontal & vertical lines
- **Dots**: Blue accent dots at intersections
- **Effect**: Tech/AI aesthetic overlay

### Typography
- **Title**: 64pt sans-serif, **UPPERCASE**
- **Color**: Black text on light background
- **Positioning**: Top-left area, multi-line word wrap
- **Effect**: Bold, prominent, readable

### Logos
- **Height**: 60px (auto-scaled by aspect ratio)
- **Position**: Centered at bottom
- **Spacing**: 12px between logos
- **Max**: 10 logos displayed
- **Effect**: Professional lineup

---

## ✅ Best Practices

### For Best Results:

1. **Company Names**
   - Use actual company names (e.g., "OpenAI" not "openai")
   - Separate with commas or "and"
   - Keep names recognizable

2. **Titles**
   - Start with "Top 10" or "Top 20"
   - Include year if relevant (2026, etc.)
   - Add industry context (AI, Fintech, Biotech, etc.)
   - Examples:
     - "Top 10 AI Companies 2026"
     - "Top 20 Fintech Leaders in Europe"

3. **Company Count**
   - Minimum: 1 company
   - Recommended: 5-10 companies
   - Maximum: 10 (display limit)

4. **Themes**
   - Let agent auto-detect (include keywords in title)
   - Or explicitly specify: "AI theme:", "Biotech theme:"

---

## 🚀 Integration with Blog

### Save Image URL to Database
```javascript
const cover = await generateCover(title, companies);
await Blog.update({
  cover_image: cover.url,
  logo_count: cover.logosDownloaded
});
```

### Display in EJS Template
```ejs
<img src="<%= blog.cover_image %>" alt="<%= blog.title %>">
```

### Serve via Express
```javascript
app.use('/blog-covers', express.static('public/blog-covers'));
```

---

## 🐛 Troubleshooting

### Logos Not Showing?
- Check internet connection to Clearbit API
- Verify company domain names are correct
- Agent will show company names as fallback
- Try again (API might be temporarily rate-limited)

### Title Text Hard to Read?
- Increase contrast by regenerating
- Text is black on light background (should be visible)
- Keep titles shorter for larger text size

### Image Not Generated?
- Check `/public/blog-covers/` directory exists
- Verify write permissions on directory
- Ensure at least one company name provided
- Check server logs for specific errors

### Company Logo Missing?
- This is expected if company has no Clearbit logo
- Agent displays company name as fallback
- Real companies like OpenAI, Google, etc. always have logos

---

## 📚 Related Commands

Request these from the agent:

- **"themes"** - Show available color themes
- **"help"** - Display help information
- **"examples"** - Show more usage examples
- **"generate"** → Create the cover image
- **"theme: biotech"** → Set specific theme
- **"clear"** → Reset current data

---

## 🎊 Success Indicators

Agent has successfully generated your cover when you see:

```
✓ Cover generated successfully!

Details:
  Title: [Your Title]
  Companies: [Company List]
  Filename: [filename].png
  URL: http://localhost:3000/blog-covers/[filename].png
  Size: [X] logos displayed
```

---

## 📞 Support

For issues or questions:
1. Check `/public/blog-covers/` for generated files
2. Review server logs for error details
3. Verify all company domains are correct
4. Ensure server is running on port 3000
5. Check internet connectivity to Clearbit

---

**Last Updated**: March 8, 2026
**Version**: 1.0
**Status**: Production Ready ✅

---

*This agent is designed for DataNext Insight Blog Platform*
