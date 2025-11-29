#!/usr/bin/env node

// Property Test Runner for Property 1: Unicode emoji removal completeness
// This script runs the property test in Node.js environment

// Mock localStorage for Node.js environment
if (typeof localStorage === 'undefined') {
    global.localStorage = {
        data: {},
        getItem(key) {
            return this.data[key] || null;
        },
        setItem(key, value) {
            this.data[key] = value;
        },
        removeItem(key) {
            delete this.data[key];
        },
        clear() {
            this.data = {};
        }
    };
}

// Load the app.js functions
const fs = require('fs');
const appCode = fs.readFileSync('./src/app.js', 'utf8');
eval(appCode);

// Load the property test code
const testCode = fs.readFileSync('./tests/property-tests.js', 'utf8');
eval(testCode);

// Run only Property 1 test
console.log('Running Property 1: Unicode emoji removal completeness\n');

const property1Test = PropertyTestRunner.tests.find(t => t.name.includes('Property 1'));
if (property1Test) {
    try {
        const result = property1Test.property();
        if (result.success) {
            console.log(`✓ Property 1: Unicode emoji removal completeness`);
            console.log(`  Ran ${result.iterations} iterations`);
            console.log('\nTest PASSED');
            process.exit(0);
        } else {
            console.error(`✗ Property 1: Unicode emoji removal completeness`);
            console.error(`  Counterexample: ${JSON.stringify(result.counterexample, null, 2)}`);
            console.error(`  Error: ${result.error}\n`);
            console.log('Test FAILED');
            process.exit(1);
        }
    } catch (error) {
        console.error(`✗ Property 1: Unicode emoji removal completeness`);
        console.error(`  ${error.message}\n`);
        console.log('Test FAILED');
        process.exit(1);
    }
} else {
    console.error('Property 1 test not found');
    process.exit(1);
}
