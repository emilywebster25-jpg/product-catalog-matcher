const ProductValidator = require('./product-validator');

class ProductMatcher {
  constructor() {
    this.validator = new ProductValidator();
  }

  // Find products matching a query with flexible matching
  findMatches(query, options = {}) {
    const results = [];
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);

    const allProducts = this.validator.getAllProducts();

    allProducts.forEach(product => {
      const score = this.calculateMatchScore(product, queryLower, queryWords);
      if (score > 0) {
        results.push({ product, score });
      }
    });
    
    // Sort by score (highest first)
    results.sort((a, b) => b.score - a.score);
    
    // Apply limit if specified
    const limit = options.limit || 10;
    return results.slice(0, limit);
  }

  // Calculate how well a product matches the query
  calculateMatchScore(product, queryLower, queryWords) {
    let score = 0;

    const name = product.name?.toLowerCase() || '';
    const brand = product.brand?.toLowerCase() || '';
    const description = product.description?.toLowerCase() || '';
    const category = product.category?.toLowerCase() || '';
    const keywords = (product.keywords || []).map(k => k.toLowerCase()).join(' ');
    
    // Exact name match
    if (name === queryLower) {
      score += 100;
    }

    // Name contains exact query
    if (name.includes(queryLower)) {
      score += 50;
    }

    // Brand contains query
    if (brand.includes(queryLower)) {
      score += 40;
    }

    // Category contains query
    if (category.includes(queryLower)) {
      score += 30;
    }

    // Keywords contain query
    if (keywords.includes(queryLower)) {
      score += 35;
    }
    
    // Check individual words
    queryWords.forEach(word => {
      if (word.length < 2) return; // Skip very short words

      if (name.includes(word)) {
        score += 20;
      }
      if (brand.includes(word)) {
        score += 15;
      }
      if (category.includes(word)) {
        score += 12;
      }
      if (keywords.includes(word)) {
        score += 18;
      }
      if (description.includes(word)) {
        score += 8;
      }
    });
    
    // Product category matching
    score += this.scoreCategoryMatch(product, queryWords);

    // Feature matching
    score += this.scoreFeatureMatch(product, queryWords);
    
    return score;
  }

  // Score based on category matching
  scoreCategoryMatch(product, queryWords) {
    let score = 0;
    const category = product.category?.toLowerCase() || '';

    // Check for common product category keywords
    const categoryKeywords = {
      'electronics': ['laptop', 'computer', 'phone', 'headphones', 'mouse', 'keyboard', 'tablet', 'tech'],
      'clothing': ['shirt', 'pants', 'jeans', 'jacket', 'hoodie', 'dress', 'apparel', 'wear'],
      'shoes': ['sneakers', 'boots', 'sandals', 'running', 'athletic', 'footwear'],
      'furniture': ['chair', 'desk', 'table', 'sofa', 'bed', 'storage'],
      'books': ['book', 'manual', 'guide', 'programming', 'learning', 'education'],
      'fitness': ['workout', 'exercise', 'gym', 'sports', 'training'],
      'outdoor': ['hiking', 'camping', 'outdoor', 'nature', 'adventure']
    };

    queryWords.forEach(word => {
      // Direct category match
      if (category.includes(word)) {
        score += 25;
      }

      // Keyword to category mapping
      Object.entries(categoryKeywords).forEach(([cat, keywords]) => {
        if (keywords.includes(word) && category.includes(cat)) {
          score += 20;
        }
      });
    });

    return score;
  }

  // Score based on product features
  scoreFeatureMatch(product, queryWords) {
    let score = 0;
    const features = (product.features || []).map(f => f.toLowerCase());

    const featureKeywords = {
      'wireless': ['bluetooth', 'cordless', 'wire-free', 'wireless'],
      'portable': ['portable', 'mobile', 'compact', 'travel'],
      'premium': ['premium', 'luxury', 'high-end', 'professional'],
      'fast': ['fast', 'quick', 'rapid', 'speed'],
      'durable': ['durable', 'strong', 'sturdy', 'reliable'],
      'comfortable': ['comfortable', 'ergonomic', 'cozy', 'soft'],
      'waterproof': ['waterproof', 'water-resistant', 'weatherproof'],
      'rechargeable': ['rechargeable', 'battery', 'charging', 'power']
    };

    queryWords.forEach(word => {
      // Direct feature match
      features.forEach(feature => {
        if (feature.includes(word)) {
          score += 15;
        }
      });

      // Keyword to feature mapping
      Object.entries(featureKeywords).forEach(([key, variations]) => {
        if (variations.includes(word)) {
          features.forEach(feature => {
            if (feature.includes(key) || variations.some(v => feature.includes(v))) {
              score += 12;
            }
          });
        }
      });
    });

    return score;
  }

  // Find similar products based on category, brand, and features
  findSimilarProducts(referenceProduct, limit = 5) {
    const results = [];
    const allProducts = this.validator.getAllProducts();

    // Get reference product characteristics
    const refCategory = referenceProduct.category?.toLowerCase() || '';
    const refBrand = referenceProduct.brand?.toLowerCase() || '';
    const refFeatures = (referenceProduct.features || []).map(f => f.toLowerCase());
    const refKeywords = (referenceProduct.keywords || []).map(k => k.toLowerCase());

    allProducts.forEach(product => {
      if (product.id === referenceProduct.id) return; // Skip self

      let similarity = 0;

      // Category similarity
      if (product.category?.toLowerCase() === refCategory) {
        similarity += 30;
      }

      // Brand similarity
      if (product.brand?.toLowerCase() === refBrand) {
        similarity += 20;
      }

      // Feature similarity
      const features = (product.features || []).map(f => f.toLowerCase());
      features.forEach(feature => {
        if (refFeatures.includes(feature)) {
          similarity += 15;
        }
      });

      // Keyword similarity
      const keywords = (product.keywords || []).map(k => k.toLowerCase());
      keywords.forEach(keyword => {
        if (refKeywords.includes(keyword)) {
          similarity += 10;
        }
      });

      if (similarity > 0) {
        results.push({ product, score: similarity });
      }
    });

    // Sort by similarity
    results.sort((a, b) => b.score - a.score);

    return results.slice(0, limit);
  }

  // Format match results for display
  formatMatches(matches, includeScore = false) {
    return matches.map(match => {
      const info = this.validator.getProductInfo(match.product);
      if (includeScore) {
        info.matchScore = match.score;
      }
      return info;
    });
  }
}

module.exports = ProductMatcher;