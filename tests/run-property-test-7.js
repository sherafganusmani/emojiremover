// Test runner for Property 7: History chronological ordering
const fs = require('fs');

// Load the app.js functions
const appCode = fs.readFileSync('./src/app.js', 'utf8');
eval(appCode);

// Mock localStorage for Node.js
global.localStorage = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = value; },
    removeItem(key) { delete this.data[key]; },
    clear() { this.data = {}; }
};

// Mock confirm
global.confirm = () => true;

// Load property tests
const testCode = fs.readFileSync('./tests/property-tests.js', 'utf8');
eval(testCode);

// Run only Property 7 test
console.log('Running Property 7: History chronological ordering\n');

const property7Test = PropertyTestRunner.tests.find(t => t.name.includes('Property 7'));
if (property7Test) {
    try {
        const result = property7Test.property();
        if (result.success) {
            console.log(`✓ ${property7Test.name}`);
            console.log(`  Ran ${result.iterations} iterations`);
            console.log('\nTest PASSED');
        } else {
            console.error(`✗ ${property7Test.name}`);
            console.error(`  Counterexample: ${JSON.stringify(result.counterexample, null, 2)}`);
            console.error(`  Error: ${result.error}\n`);
            console.log('Test FAILED');
        }
    } catch (error) {
        console.error(`✗ ${property7Test.name}`);
        console.error(`  ${error.message}\n`);
        console.log('Test FAILED');
    }
} else {
    console.error('Property 7 test not found');
}
