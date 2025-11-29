#!/usr/bin/env node

/**
 * Comprehensive Property Test Runner
 * Runs all property-based tests and reports results
 * Node.js compatible version
 */

const fs = require('fs');
const path = require('path');

// Mock DOM for Node.js environment
global.document = {
    addEventListener: () => {},
    createElement: () => ({
        setAttribute: () => {},
        style: {},
        value: '',
        select: () => {},
        appendChild: () => {},
        removeChild: () => {}
    }),
    body: {
        appendChild: () => {},
        removeChild: () => {}
    },
    execCommand: () => true,
    cookie: ''
};

global.window = {
    addEventListener: () => {},
    location: { hash: '' },
    fetch: () => Promise.reject(new Error('Network disabled')),
    localStorage: {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
        clear: () => {},
        length: 0
    }
};

global.navigator = {
    clipboard: {
        writeText: () => Promise.resolve()
    }
};

global.XMLHttpRequest = function() {
    this.open = () => {};
};

// Load app.js
let appCode = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
// Remove the DOMContentLoaded event listener to avoid errors
appCode = appCode.split('document.addEventListener(\'DOMContentLoaded\'')[0];
eval(appCode);

// Load property-tests.js
let testCode = fs.readFileSync(path.join(__dirname, './property-tests.js'), 'utf8');
// Remove the window load event listener
testCode = testCode.split('if (typeof window !== \'undefined\')')[0];
eval(testCode);

// Run the tests
console.log('='.repeat(80));
console.log('PROPERTY-BASED TEST SUITE');
console.log('='.repeat(80));
console.log('');

const result = PropertyTestRunner.run();

console.log('');
console.log('='.repeat(80));
if (result) {
    console.log('ALL TESTS PASSED ✓');
} else {
    console.log('SOME TESTS FAILED ✗');
    console.log('');
    console.log('Failed Tests:');
    PropertyTestRunner.failedExamples.forEach((example, index) => {
        console.log(`\n${index + 1}. ${example.name}`);
        console.log(`   Error: ${example.error}`);
        if (example.counterexample) {
            console.log(`   Counterexample: ${JSON.stringify(example.counterexample, null, 2)}`);
        }
    });
}
console.log('='.repeat(80));

process.exit(result ? 0 : 1);
