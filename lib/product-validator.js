const fs = require('fs');
const path = require('path');

class ProductValidator {
  constructor() {
    this.products = null;
    this.productMap = new Map();
    this.loadDatabase();
  }

  loadDatabase() {
    try {
      const dbPath = path.join(__dirname, '..', 'data', 'products.json');
      const data = fs.readFileSync(dbPath, 'utf8');
      this.products = JSON.parse(data);
      
      // Create lookup maps for faster access
      this.products.forEach(product => {
        this.productMap.set(product.id, product);

        // Also index by name (lowercase for case-insensitive matching)
        const nameKey = product.name?.toLowerCase();
        if (nameKey) {
          if (!this.productMap.has(nameKey)) {
            this.productMap.set(nameKey, []);
          }
          this.productMap.get(nameKey).push(product);
        }
      });
      
      console.log(`Loaded ${this.products.length} products from database`);
    } catch (error) {
      console.error('Failed to load product database:', error);
      throw error;
    }
  }

  // Validate if a product exists by ID
  validateById(productId) {
    return this.productMap.has(productId);
  }

  // Validate if a product exists by name
  validateByName(name) {
    const nameKey = name?.toLowerCase();
    return this.productMap.has(nameKey);
  }

  // Get product by ID
  getProductById(productId) {
    return this.productMap.get(productId);
  }

  // Get products by name (can return multiple)
  getProductsByName(name) {
    const nameKey = name?.toLowerCase();
    return this.productMap.get(nameKey) || [];
  }

  // Get all products as array
  getAllProducts() {
    return this.products;
  }

  // Validate multiple products at once
  validateBatch(productIdentifiers) {
    const results = {
      valid: [],
      invalid: []
    };

    productIdentifiers.forEach(identifier => {
      if (this.validateById(identifier) || this.validateByName(identifier)) {
        results.valid.push(identifier);
      } else {
        results.invalid.push(identifier);
      }
    });

    return results;
  }

  // Get product info for display
  getProductInfo(product) {
    if (!product) return null;

    return {
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      description: product.description,
      keywords: product.keywords || [],
      features: product.features || [],
      color: product.color || []
    };
  }
}

module.exports = ProductValidator;