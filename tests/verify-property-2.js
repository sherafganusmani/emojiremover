// Simple verification script for Property 2
// This can be run directly in Node.js

// Mock localStorage for Node.js
if (typeof localStorage === 'undefined') {
    global.localStorage = {
        data: {},
        getItem(key) { return this.data[key] || null; },
        setItem(key, value) { this.data[key] = value; },
        removeItem(key) { delete this.data[key]; },
        clear() { this.data = {}; }
    };
}

// Mock confirm for Node.js
if (typeof confirm === 'undefined') {
    global.confirm = function() { return true; };
}

// Mock document for Node.js
if (typeof document === 'undefined') {
    global.document = {
        addEventListener: function() {}
    };
}

// Load app.js
const fs = require('fs');
const path = require('path');

// Read and execute app.js
const appPath = path.join(__dirname, '../src/app.js');
const appCode = fs.readFileSync(appPath, 'utf8');
eval(appCode);

// Test generators
function generateEmojifiedChar() {
    const emojifiedChars = [
        '✓', '✔', '✅',           // Checkmarks
        '→', '←', '↑', '↓',       // Arrows
        '➡', '⬅', '⬆', '⬇',      // More arrows
        '⛔', '⚠', '❌',           // Symbols
        '⭐', '❤', '♥',           // More symbols
        '●', '○', '■', '□',       // Geometric shapes
        '◆', '◇'                  // More geometric shapes
    ];
    
    return emojifiedChars[Math.floor(Math.random() * emojifiedChars.length)];
}

function generateTextWithEmojifiedChars() {
    const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}';
    const textLength = Math.floor(Math.random() * 50) + 5;
    const emojifiedCount = Math.floor(Math.random() * 10) + 1;
    
    let result = '';
    
    for (let i = 0; i < textLength; i++) {
        result += safeChars.charAt(Math.floor(Math.random() * safeChars.length));
    }
    
    for (let i = 0; i < emojifiedCount; i++) {
        const position = Math.floor(Math.random() * (result.length + 1));
        const emojified = generateEmojifiedChar();
        result = result.slice(0, position) + emojified + result.slice(position);
    }
    
    return result;
}

// Property 2 Test
function testProperty2() {
    const iterations = 100;
    let successCount = 0;
    let counterexample = null;
    let error = null;

    for (let i = 0; i < iterations; i++) {
        try {
            const input = generateTextWithEmojifiedChars();
            const output = cleanText(input);

            const emojifiedPattern = /[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇]/g;

            const matches = output.match(emojifiedPattern);
            if (matches && matches.length > 0) {
                counterexample = {
                    input: input,
                    output: output,
                    foundEmojified: matches,
                    iteration: i
                };
                error = `Expected output to contain no emojified characters, but found: ${matches.join(', ')}`;
                return {
                    success: false,
                    counterexample: counterexample,
                    error: error,
                    iterations: successCount
                };
            }

            successCount++;
        } catch (e) {
            counterexample = { iteration: i };
            error = e.message;
            return {
                success: false,
                counterexample: counterexample,
                error: error,
                iterations: successCount
            };
        }
    }

    return {
        success: true,
        iterations: successCount
    };
}

// Run the test
console.log('Running Property 2: Emojified character removal completeness\n');
const result = testProperty2();

if (result.success) {
    console.log(`✓ Property 2: Emojified character removal completeness`);
    console.log(`  Ran ${result.iterations} iterations`);
    console.log('\nTest PASSED');
    process.exit(0);
} else {
    console.error(`✗ Property 2: Emojified character removal completeness`);
    console.error(`  Counterexample: ${JSON.stringify(result.counterexample, null, 2)}`);
    console.error(`  Error: ${result.error}\n`);
    console.log('Test FAILED');
    process.exit(1);
}
