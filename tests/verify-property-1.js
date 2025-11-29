// Simple verification script for Property 1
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

// Load app.js
const fs = require('fs');
const path = require('path');

// Read and execute app.js
const appPath = path.join(__dirname, '../src/app.js');
const appCode = fs.readFileSync(appPath, 'utf8');
eval(appCode);

// Test generators
function generateUnicodeEmoji() {
    const emojiRanges = [
        { start: 0x1F600, end: 0x1F64F },
        { start: 0x1F300, end: 0x1F5FF },
        { start: 0x1F680, end: 0x1F6FF },
        { start: 0x1F900, end: 0x1F9FF },
        { start: 0x1F1E0, end: 0x1F1FF },
        { start: 0x2600, end: 0x26FF },
        { start: 0x2700, end: 0x27BF }
    ];
    const range = emojiRanges[Math.floor(Math.random() * emojiRanges.length)];
    const codePoint = range.start + Math.floor(Math.random() * (range.end - range.start + 1));
    return String.fromCodePoint(codePoint);
}

function generateTextWithUnicodeEmojis() {
    const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}';
    const textLength = Math.floor(Math.random() * 50) + 5;
    const emojiCount = Math.floor(Math.random() * 10) + 1;
    
    let result = '';
    for (let i = 0; i < textLength; i++) {
        result += safeChars.charAt(Math.floor(Math.random() * safeChars.length));
    }
    
    for (let i = 0; i < emojiCount; i++) {
        const position = Math.floor(Math.random() * (result.length + 1));
        const emoji = generateUnicodeEmoji();
        result = result.slice(0, position) + emoji + result.slice(position);
    }
    
    return result;
}

// Property 1 Test
function testProperty1() {
    const iterations = 100;
    let successCount = 0;
    let counterexample = null;
    let error = null;

    for (let i = 0; i < iterations; i++) {
        try {
            const input = generateTextWithUnicodeEmojis();
            const output = cleanText(input);

            const emojiRanges = [
                /[\u1F600-\u1F64F]/g,
                /[\u1F300-\u1F5FF]/g,
                /[\u1F680-\u1F6FF]/g,
                /[\u1F900-\u1F9FF]/g,
                /[\u1F1E0-\u1F1FF]/g,
                /[\u2600-\u26FF]/g,
                /[\u2700-\u27BF]/g
            ];

            for (const range of emojiRanges) {
                const matches = output.match(range);
                if (matches && matches.length > 0) {
                    counterexample = {
                        input: input,
                        output: output,
                        foundEmojis: matches,
                        iteration: i
                    };
                    error = `Expected output to contain no Unicode emojis, but found: ${matches.join(', ')}`;
                    return {
                        success: false,
                        counterexample: counterexample,
                        error: error,
                        iterations: successCount
                    };
                }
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
console.log('Running Property 1: Unicode emoji removal completeness\n');
const result = testProperty1();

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
