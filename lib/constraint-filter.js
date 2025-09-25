class ConstraintFilter {
  // Filter products based on constraints
  filterProducts(products, constraints = {}) {
    let filtered = [...products];

    // Filter by brand
    if (constraints.brand) {
      filtered = this.filterByBrand(filtered, constraints.brand);
    }

    // Filter by category
    if (constraints.category) {
      filtered = this.filterByCategory(filtered, constraints.category);
    }

    // Filter by price range
    if (constraints.minPrice || constraints.maxPrice) {
      filtered = this.filterByPrice(filtered, constraints.minPrice, constraints.maxPrice);
    }

    // Filter by features
    if (constraints.features && constraints.features.length > 0) {
      filtered = this.filterByFeatures(filtered, constraints.features);
    }

    // Filter by color
    if (constraints.color) {
      filtered = this.filterByColor(filtered, constraints.color);
    }

    return filtered;
  }

  // Filter by brand
  filterByBrand(products, brand) {
    const normalizedBrand = brand.toLowerCase();

    return products.filter(item => {
      const product = item.product || item;
      const productBrand = product.brand?.toLowerCase() || '';

      return productBrand.includes(normalizedBrand);
    });
  }

  // Filter by category
  filterByCategory(products, category) {
    const normalizedCategory = category.toLowerCase();

    return products.filter(item => {
      const product = item.product || item;
      const productCategory = product.category?.toLowerCase() || '';

      return productCategory.includes(normalizedCategory);
    });
  }

  // Filter by price range
  filterByPrice(products, minPrice, maxPrice) {
    return products.filter(item => {
      const product = item.product || item;
      const price = product.price || 0;

      let inRange = true;
      if (minPrice && price < minPrice) inRange = false;
      if (maxPrice && price > maxPrice) inRange = false;

      return inRange;
    });
  }

  // Filter by features
  filterByFeatures(products, requiredFeatures) {
    return products.filter(item => {
      const product = item.product || item;
      const productFeatures = (product.features || []).map(f => f.toLowerCase());

      // Check if product has all required features
      return requiredFeatures.every(feature =>
        productFeatures.some(productFeature =>
          productFeature.includes(feature.toLowerCase())
        )
      );
    });
  }

  // Filter by color
  filterByColor(products, color) {
    const normalizedColor = color.toLowerCase();

    return products.filter(item => {
      const product = item.product || item;
      const colors = (product.color || []).map(c => c.toLowerCase());

      return colors.some(productColor =>
        productColor.includes(normalizedColor)
      );
    });
  }

  // Apply filters and rank results
  rankFilteredResults(matches, constraints = {}) {
    // First apply constraints
    let filtered = this.filterProducts(matches, constraints);

    // If no results after filtering, return empty array
    if (filtered.length === 0) {
      return [];
    }

    // Apply ranking boosts based on constraints
    filtered = this.applyRankingBoosts(filtered, constraints);

    // Sort by final score
    filtered.sort((a, b) => (b.finalScore || b.score) - (a.finalScore || a.score));

    return filtered;
  }

  // Apply ranking boosts for preferred attributes
  applyRankingBoosts(matches, constraints = {}) {
    return matches.map(match => {
      const product = match.product || match;
      let boost = 0;

      // Boost for preferred brand
      if (constraints.preferredBrand) {
        const preferredBrand = constraints.preferredBrand.toLowerCase();
        const productBrand = product.brand?.toLowerCase() || '';
        if (productBrand.includes(preferredBrand)) {
          boost += 10;
        }
      }

      // Boost for price range preferences
      if (constraints.budgetFriendly && product.price && product.price < 50) {
        boost += 15;
      }

      if (constraints.premium && product.price && product.price > 200) {
        boost += 12;
      }

      // Boost for highly rated features
      if (constraints.popularFeatures) {
        const features = (product.features || []).map(f => f.toLowerCase());
        const popularFeatures = constraints.popularFeatures.map(f => f.toLowerCase());
        popularFeatures.forEach(feature => {
          if (features.some(f => f.includes(feature))) {
            boost += 8;
          }
        });
      }

      return {
        ...match,
        finalScore: (match.score || 0) + boost
      };
    });
  }

  // Get summary of filtered results
  getFilterSummary(originalCount, filteredCount, constraints) {
    const summary = {
      originalCount,
      filteredCount,
      filtersApplied: [],
      removedCount: originalCount - filteredCount
    };

    // Document which filters were applied
    if (constraints.brand) summary.filtersApplied.push(`Brand: ${constraints.brand}`);
    if (constraints.category) summary.filtersApplied.push(`Category: ${constraints.category}`);
    if (constraints.minPrice || constraints.maxPrice) {
      const priceRange = `$${constraints.minPrice || 0} - $${constraints.maxPrice || '∞'}`;
      summary.filtersApplied.push(`Price: ${priceRange}`);
    }
    if (constraints.features) summary.filtersApplied.push(`Features: ${constraints.features.join(', ')}`);
    if (constraints.color) summary.filtersApplied.push(`Color: ${constraints.color}`);

    return summary;
  }
}

module.exports = ConstraintFilter;