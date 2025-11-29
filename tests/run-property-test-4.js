// Simple test runner for Property 4
const fs = require('fs');

// Load the core functions
const appCode = fs.readFileSync('src/app.js', 'utf8');
eval(appCode);

// Load the property tests
const propertyCode = fs.readFileSync('tests/property-tests.js', 'utf8');
eval(propertyCode);

// Run the tests
const result = PropertyTestRunner.run();
process.exit(result ? 0 : 1);
