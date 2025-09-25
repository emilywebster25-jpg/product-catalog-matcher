# 🛍️ Product Catalog Matcher

**A smart search engine that finds products based on natural language queries with fuzzy matching and advanced filtering.**

## 📋 What It Is

This tool helps you find real products when you have natural requests like "wireless headphones" or "ergonomic office chair." Instead of exact keyword matching, it uses intelligent scoring to find products that match what you're actually looking for, even with imprecise descriptions.

**Key Components:**
- 🔍 **Fuzzy product search** that finds similar products, not just exact matches
- ✅ **Advanced filtering** by brand, price, category, and features
- 🎯 **Smart scoring** that ranks results by relevance
- 💡 **Product recommendations** based on similarity algorithms
- 📊 **Multiple search modes** for different use cases

## ⚙️ How It Works

### Basic Product Search
1. **Enter a search query** like "bluetooth keyboard" or "programming book"
2. **Add optional filters** (brand preferences, price range, required features)
3. **Get ranked results** with match scores and detailed product information
4. **Explore recommendations** for similar products

### What It Actually Does
- **Searches product catalog** with natural language understanding
- **Finds similar products** when exact matches don't exist
- **Applies smart filtering** by price, brand, category, and features
- **Ranks results** by relevance score based on multiple factors
- **Provides recommendations** using product similarity algorithms

## 💡 Why I Made It

I wanted to create a search system that understands intent rather than just matching keywords. Traditional product search often fails when users describe what they want naturally - this system bridges that gap with intelligent matching algorithms.

**The Problem:** Keyword-based search often misses relevant products when users search naturally.

**My Approach:** Build a fuzzy matching system with scoring algorithms that understand product relationships, using comprehensive feature analysis and similarity detection.

## Quick Start Guide

### Option 1: Run the Demo
1. **Clone and navigate**: `cd product-catalog-matcher`
2. **Run the test**: `node test/run-test.js`
3. **See example results** with search, filtering, and recommendations

### Option 2: Use the API
```javascript
const ProductSearchEngine = require('./lib/product-search-engine');
const engine = new ProductSearchEngine();

// Basic search
const result = await engine.processProductRequest("wireless headphones");

// Advanced search with filters
const filtered = await engine.advancedSearch("laptop", {
  brand: "Apple",
  minPrice: 500,
  maxPrice: 2000,
  features: ["wireless"],
  limit: 3
});

// Get product recommendations
const recommendations = await engine.getRecommendations("WH-001", 5);
```

### Option 3: Batch Processing
```javascript
// Process multiple search queries at once
const requests = ["gaming mouse", "standing desk", "programming books"];
const results = await engine.processBatch(requests, {
  maxPrice: 200,
  category: "Electronics"
});
```

## Project Structure

```
product-catalog-matcher/
├── lib/                          # Core search engine
│   ├── product-matcher.js        # Fuzzy matching algorithms
│   ├── product-validator.js      # Product database management
│   ├── constraint-filter.js      # Advanced filtering logic
│   └── product-search-engine.js  # Main API interface
├── data/
│   └── products.json             # Sample product database
├── test/
│   ├── sample-request.json       # Example search queries
│   └── run-test.js               # Comprehensive test suite
└── outputs/                      # Generated search results
```

## Key Features

- **🔍 Natural Language Search**: Search with phrases like "affordable wireless mouse"
- **🎯 Smart Scoring**: Multi-factor relevance scoring based on name, brand, features, and keywords
- **💰 Price Filtering**: Filter by budget ranges and price preferences
- **🏷️ Brand & Category Filters**: Narrow results by preferred brands or product categories
- **✨ Feature Matching**: Find products with specific features (wireless, waterproof, etc.)
- **💡 Recommendations**: Discover similar products using similarity algorithms
- **📊 Batch Processing**: Handle multiple search queries efficiently
- **📈 Analytics**: Generate statistics and insights from search results

## Real Example

**Search Query:** `"wireless headphones"`

**With Constraints:**
```json
{
  "maxPrice": 300,
  "features": ["noise cancelling"],
  "preferredBrand": "Sony"
}
```

**Results:**
1. **Sony WH-1000XM4** - Score: 95.2
   - Price: $349.99 → *filtered out by price*
2. **Apple AirPods Pro** - Score: 87.5
   - Features: Active Noise Cancellation ✅
   - Price: $249.99 ✅

## Algorithm Details

**Scoring Factors:**
- **Exact name match**: 100 points
- **Partial name match**: 50 points
- **Brand match**: 40 points
- **Category match**: 30 points
- **Keyword match**: 35 points
- **Feature similarity**: 15 points per matching feature
- **Description relevance**: 8 points

**Smart Filtering:**
- Price range enforcement
- Required feature validation
- Brand preference boosting
- Category-based grouping
- Color and style matching

## Sample Dataset

The project includes 14 sample products across categories:
- **Electronics**: Headphones, laptops, keyboards, mice, tablets
- **Furniture**: Office chairs, standing desks
- **Books**: Programming and development guides
- **Clothing**: Jackets, jeans
- **Shoes**: Running shoes, sneakers

Perfect for demonstrating search algorithms without proprietary data.

## Getting Help

This project works well with Claude Code for:
- **Adding new product categories** to the sample dataset
- **Understanding the scoring algorithms** and match logic
- **Extending filtering capabilities** for new product attributes
- **Implementing new search features** like autocomplete or suggestions

---

*A practical demonstration of fuzzy search algorithms and intelligent product matching.*