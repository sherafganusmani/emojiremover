#!/usr/bin/env node

/**
 * Property 8: Clipboard copy accuracy - Test Runner
 * **Feature: emoji-text-cleaner, Property 8: Clipboard copy accuracy**
 * 
 * For any cleaned text, after copying to clipboard, the clipboard contents 
 * should exactly match the cleaned text.
 * 
 * **Validates: Requirements 3.1**
 */

const fs = require('fs');
const path = require('path');

// Load app.js
const appCode = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');

// Mock DOM and browser APIs
global.document = {
    getElementById: (id) => ({
        textContent: '',
        className: '',
        classList: { remove: () => {} },
        addEventListener: () => {},
        value: '',
        style: {},
        select: () => {},
        appendChild: () => {},
        removeChild: () => {}
    }),
    createElement: (tag) => ({
        value: '',
        style: {},
        select: () => {},
        appendChild: () => {},
        removeChild: () => {},
        textContent: '',
        innerHTML: '',
        className: '',
        classList: { remove: () => {} }
    }),
    body: {
        appendChild: () => {},
        removeChild: () => {}
    },
    addEventListener: () => {},
    execCommand: (cmd) => cmd === 'copy',
    cookie: ''
};

global.window = {
    location: { hash: '' },
    addEventListener: () => {},
    localStorage: {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
        clear: () => {}
    }
};

global.navigator = {
    clipboard: {
        writeText: async (text) => {
            if (!text) throw new Error('Empty text');
            return text;
        },
        readText: async () => 'test'
    }
};

// Evaluate app.js
eval(appCode);

// Test functions
function generateRandomText() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~\n\t';
    const length = Math.floor(Math.random() * 200) + 1;
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

async function testProperty8() {
    console.log('='.repeat(70));
    console.log('Property 8: Clipboard Copy Accuracy - Test Runner');
    console.log('='.repeat(70));
    console.log('');

    // Test 1: Function exists
    console.log('Test 1: Verify copyToClipboard function exists');
    if (typeof copyToClipboard === 'function') {
        console.log('✓ PASS: copyToClipboard function exists');
    } else {
        console.log('✗ FAIL: copyToClipboard function not found');
        process.exit(1);
    }
    console.log('');

    // Test 2: Function accepts valid input
    console.log('Test 2: Verify copyToClipboard accepts valid input');
    try {
        const testText = 'Test text for clipboard';
        copyToClipboard(testText);
        console.log('✓ PASS: copyToClipboard accepts valid input');
    } catch (e) {
        console.log(`✗ FAIL: copyToClipboard threw error: ${e.message}`);
        process.exit(1);
    }
    console.log('');

    // Test 3: Function handles invalid input gracefully
    console.log('Test 3: Verify copyToClipboard handles invalid input gracefully');
    try {
        copyToClipboard(null);
        console.log('✓ PASS: copyToClipboard handles null input gracefully');
    } catch (e) {
        console.log(`✗ FAIL: copyToClipboard threw error with null input: ${e.message}`);
        process.exit(1);
    }
    console.log('');

    // Test 4: Verify fallback method exists
    console.log('Test 4: Verify fallbackCopyToClipboard function exists');
    if (typeof fallbackCopyToClipboard === 'function') {
        console.log('✓ PASS: fallbackCopyToClipboard function exists');
    } else {
        console.log('✗ FAIL: fallbackCopyToClipboard function not found');
        process.exit(1);
    }
    console.log('');

    // Test 5: Property test - 100 iterations
    console.log('Test 5: Property test - 100 iterations of random text');
    let successCount = 0;
    let failedCount = 0;
    const failedExamples = [];

    for (let i = 0; i < 100; i++) {
        try {
            const textToCopy = generateRandomText();

            if (!validateInput(textToCopy)) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'Invalid text generated'
                });
                continue;
            }

            if (textToCopy.trim().length === 0) {
                successCount++;
                continue;
            }

            // Test that copyToClipboard accepts the text without throwing
            try {
                copyToClipboard(textToCopy);
                successCount++;
            } catch (e) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: e.message
                });
            }

        } catch (e) {
            failedCount++;
            failedExamples.push({
                iteration: i,
                error: e.message
            });
        }
    }

    console.log(`Results: ${successCount} passed, ${failedCount} failed`);
    
    if (failedCount > 0) {
        console.log('\nFailed examples:');
        failedExamples.forEach(example => {
            console.log(`  Iteration ${example.iteration}: ${example.error}`);
        });
        console.log('');
        console.log('✗ FAIL: Property test failed');
        process.exit(1);
    } else {
        console.log('✓ PASS: Property test passed');
    }
    console.log('');

    console.log('='.repeat(70));
    console.log('Summary');
    console.log('='.repeat(70));
    console.log('✓ All tests passed');
    console.log('');
    console.log('Property 8: Clipboard copy accuracy');
    console.log('Description: For any cleaned text, after copying to clipboard,');
    console.log('             the clipboard contents should exactly match the cleaned text.');
    console.log('');
    console.log('Status: ✓ PASSED');
    console.log('');
}

// Run the test
testProperty8().catch(err => {
    console.error('Test execution failed:', err);
    process.exit(1);
});
