const ProductMatcher = require('./product-matcher');
const ConstraintFilter = require('./constraint-filter');

class ProductSearchEngine {
  constructor() {
    this.matcher = new ProductMatcher();
    this.filter = new ConstraintFilter();
  }

  // Process a single product search request
  async processProductRequest(request, constraints = {}) {
    // Find matching products
    const matches = this.matcher.findMatches(request, { limit: 20 });

    if (matches.length === 0) {
      return {
        request: request,
        status: 'no_matches',
        message: `No products found matching: ${request}`,
        suggestions: []
      };
    }

    // Apply constraints to filter results
    const filtered = this.filter.rankFilteredResults(matches, constraints);

    if (filtered.length === 0) {
      return {
        request: request,
        status: 'filtered_out',
        message: `Found products but none match the constraints`,
        suggestions: this.formatTopMatches(matches.slice(0, 3))
      };
    }

    // Format the results
    const results = this.formatResults(filtered, constraints);

    return {
      request: request,
      status: 'success',
      matches: results
    };
  }

  // Format product results
  formatResults(matches, constraints) {
    const formatted = [];
    const limit = constraints.limit || 5;

    for (let i = 0; i < Math.min(matches.length, limit); i++) {
      const match = matches[i];
      const product = match.product || match;

      // Get basic product info
      const info = {
        id: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        description: product.description,
        features: product.features || [],
        keywords: product.keywords || [],
        colors: product.color || [],
        match_score: match.finalScore || match.score || 0
      };

      formatted.push(info);
    }

    return formatted;
  }

  // Format top matches for suggestions
  formatTopMatches(matches) {
    return matches.map(match => {
      const product = match.product || match;
      return {
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price
      };
    });
  }

  // Process multiple product requests at once
  async processBatch(requests, constraints = {}) {
    const results = {
      processed_at: new Date().toISOString(),
      total_requests: requests.length,
      products: []
    };

    // Process each request
    for (const request of requests) {
      const result = await this.processProductRequest(request, constraints);
      results.products.push(result);
    }

    return results;
  }

  // Search with advanced filtering options
  async advancedSearch(query, options = {}) {
    const constraints = {
      brand: options.brand,
      category: options.category,
      minPrice: options.minPrice,
      maxPrice: options.maxPrice,
      features: options.features,
      color: options.color,
      limit: options.limit || 10,
      ...options
    };

    return this.processProductRequest(query, constraints);
  }

  // Get product recommendations based on similar products
  async getRecommendations(productId, limit = 5) {
    const product = this.matcher.validator.getProductById(productId);

    if (!product) {
      return {
        status: 'error',
        message: `Product with ID ${productId} not found`
      };
    }

    const similar = this.matcher.findSimilarProducts(product, limit);

    return {
      status: 'success',
      reference_product: {
        id: product.id,
        name: product.name,
        brand: product.brand
      },
      recommendations: similar.map(match => ({
        id: match.product.id,
        name: match.product.name,
        brand: match.product.brand,
        category: match.product.category,
        price: match.product.price,
        similarity_score: match.score
      }))
    };
  }

  // Generate summary statistics
  generateStats(results) {
    const stats = {
      total_matches: 0,
      categories: {},
      brands: {},
      price_ranges: {
        under_50: 0,
        '50_to_200': 0,
        over_200: 0
      },
      average_match_score: 0
    };

    results.products?.forEach(result => {
      if (result.status === 'success' && result.matches) {
        stats.total_matches += result.matches.length;
        let totalScore = 0;

        result.matches.forEach(match => {
          // Category stats
          const category = match.category || 'Unknown';
          stats.categories[category] = (stats.categories[category] || 0) + 1;

          // Brand stats
          const brand = match.brand || 'Unknown';
          stats.brands[brand] = (stats.brands[brand] || 0) + 1;

          // Price range stats
          const price = match.price || 0;
          if (price < 50) stats.price_ranges.under_50++;
          else if (price <= 200) stats.price_ranges['50_to_200']++;
          else stats.price_ranges.over_200++;

          totalScore += match.match_score || 0;
        });

        if (result.matches.length > 0) {
          stats.average_match_score += totalScore / result.matches.length;
        }
      }
    });

    if (results.products?.length > 0) {
      stats.average_match_score = stats.average_match_score / results.products.length;
    }

    return stats;
  }

  // Generate formatted output for display
  generateOutput(results, format = 'text') {
    if (format === 'json') {
      return JSON.stringify(results, null, 2);
    }

    let output = [];
    output.push('Product Search Results');
    output.push('='.repeat(50));
    output.push(`Processed: ${results.processed_at}`);
    output.push(`Total Requests: ${results.total_requests}`);
    output.push('');

    results.products?.forEach((productResult, index) => {
      output.push(`Query ${index + 1}: "${productResult.request}"`);
      output.push('-'.repeat(30));

      if (productResult.status !== 'success') {
        output.push(`Status: ${productResult.status}`);
        output.push(`Message: ${productResult.message}`);

        if (productResult.suggestions && productResult.suggestions.length > 0) {
          output.push('Similar products found:');
          productResult.suggestions.forEach(sug => {
            output.push(`  - ${sug.name} by ${sug.brand} ($${sug.price})`);
          });
        }
      } else {
        output.push(`Found ${productResult.matches.length} matching products:`);
        output.push('');

        productResult.matches.forEach((match, matchIndex) => {
          const prefix = matchIndex === 0 ? '🏆 BEST MATCH:' : `   ${matchIndex + 1}.`;
          output.push(`${prefix} ${match.name}`);
          output.push(`      Brand: ${match.brand} | Category: ${match.category}`);
          output.push(`      Price: $${match.price} | Score: ${match.match_score.toFixed(1)}`);

          if (match.features.length > 0) {
            output.push(`      Features: ${match.features.slice(0, 3).join(', ')}`);
          }

          if (matchIndex === 0 && match.description) {
            output.push(`      ${match.description}`);
          }
          output.push('');
        });
      }
      output.push('');
    });

    // Add stats summary
    const stats = this.generateStats(results);
    output.push('Summary Statistics');
    output.push('-'.repeat(20));
    output.push(`Total Products Found: ${stats.total_matches}`);
    output.push(`Average Match Score: ${stats.average_match_score.toFixed(1)}`);
    output.push(`Top Categories: ${Object.entries(stats.categories).slice(0, 3).map(([cat, count]) => `${cat} (${count})`).join(', ')}`);

    return output.join('\n');
  }
}

module.exports = ProductSearchEngine;