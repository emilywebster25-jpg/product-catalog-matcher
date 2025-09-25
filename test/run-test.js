const fs = require('fs');
const path = require('path');
const ProductSearchEngine = require('../lib/product-search-engine');

async function runTest() {
  console.log('🛍️  Product Catalog Matcher - Test Run');
  console.log('====================================\n');

  try {
    // Initialize the search engine
    const engine = new ProductSearchEngine();
    console.log('✅ Search engine initialized with product database');

    // Load test request
    const requestPath = path.join(__dirname, 'sample-request.json');
    const requestData = JSON.parse(fs.readFileSync(requestPath, 'utf8'));
    console.log(`📋 Loaded test request with ${requestData.search_queries.length} queries\n`);

    // Process the batch request
    const results = await engine.processBatch(requestData.search_queries, requestData.constraints);

    // Generate formatted output
    const output = engine.generateOutput(results, 'text');
    console.log(output);

    // Save results to file
    const outputPath = path.join(__dirname, '..', 'outputs', 'search-results-001.json');

    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    console.log(`\n💾 Results saved to: ${outputPath}`);

    // Demonstrate advanced search
    console.log('\n' + '='.repeat(50));
    console.log('🔍 Advanced Search Example');
    console.log('='.repeat(50));

    const advancedResult = await engine.advancedSearch('laptop', {
      brand: 'Apple',
      minPrice: 500,
      maxPrice: 2500,
      category: 'Electronics',
      limit: 3
    });

    console.log('\nAdvanced Search: "laptop" (Apple, $500-$2500)');
    console.log('-'.repeat(40));
    if (advancedResult.matches) {
      advancedResult.matches.forEach((match, index) => {
        console.log(`${index + 1}. ${match.name}`);
        console.log(`   ${match.brand} - $${match.price}`);
        console.log(`   Score: ${match.match_score.toFixed(1)}`);
      });
    } else {
      console.log('No matches found with those constraints');
    }

    // Demonstrate recommendations
    console.log('\n' + '='.repeat(50));
    console.log('💡 Product Recommendations Example');
    console.log('='.repeat(50));

    const recommendations = await engine.getRecommendations('WH-001', 3);
    if (recommendations.status === 'success') {
      console.log(`\nRecommendations for: ${recommendations.reference_product.name}`);
      console.log('-'.repeat(40));
      recommendations.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec.name} by ${rec.brand}`);
        console.log(`   Category: ${rec.category} | Price: $${rec.price}`);
        console.log(`   Similarity: ${rec.similarity_score}`);
      });
    }

    console.log('\n✅ Test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the test
runTest();