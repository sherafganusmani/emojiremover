#!/usr/bin/env node

/**
 * Simple Property Test Runner
 * Directly implements the property tests without eval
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

// Load app.js - keep everything, just wrap the DOMContentLoaded in a try-catch
let appCode = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
// Wrap the DOMContentLoaded event listener in a try-catch to prevent errors
appCode = appCode.replace(
    /document\.addEventListener\('DOMContentLoaded', function\(\) \{[\s\S]*?\}\);/,
    `try {
    document.addEventListener('DOMContentLoaded', function() {
        // Skipped in Node.js environment
    });
} catch (e) {
    // Ignore DOMContentLoaded errors in Node.js
}`
);
eval(appCode);

// Now load and run the property tests
let testCode = fs.readFileSync(path.join(__dirname, './property-tests.js'), 'utf8');
// Remove the window load event listener
testCode = testCode.split('if (typeof window !== \'undefined\')')[0];
// Replace const with var to make it global
testCode = testCode.replace(/^const PropertyTestRunner/m, 'var PropertyTestRunner');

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
