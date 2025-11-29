#!/usr/bin/env node

// Mock DOM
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

const fs = require('fs');
let appCode = fs.readFileSync('./src/app.js', 'utf8');
appCode = appCode.replace(
    /document\.addEventListener\('DOMContentLoaded', function\(\) \{[\s\S]*?\}\);/,
    'try { document.addEventListener("DOMContentLoaded", function() {}); } catch (e) {}'
);
eval(appCode);

// Load test code
let testCode = fs.readFileSync('./tests/property-tests.js', 'utf8');
testCode = testCode.split('if (typeof window !== \'undefined\')')[0];
testCode = testCode.replace(/^const PropertyTestRunner/m, 'var PropertyTestRunner');
eval(testCode);

// Run Property 1 test manually with detailed output
console.log('Running Property 1 test with detailed output...\n');

const iterations = 20;
let failureCount = 0;

for (let i = 0; i < iterations; i++) {
    const input = generateTextWithUnicodeEmojis();
    const output = cleanText(input);
    
    // Check if output contains any Unicode emojis
    const emojiRanges = [
        [0x1F600, 0x1F64F],
        [0x1F300, 0x1F5FF],
        [0x1F680, 0x1F6FF],
        [0x1F900, 0x1F9FF],
        [0x1F1E0, 0x1F1FF],
        [0x2600, 0x26FF],
        [0x2700, 0x27BF]
    ];

    function isUnicodeEmoji(char) {
        const codePoint = char.codePointAt(0);
        for (const [start, end] of emojiRanges) {
            if (codePoint >= start && codePoint <= end) {
                return true;
            }
        }
        return false;
    }

    const foundEmojis = [];
    for (const char of Array.from(output)) {
        if (isUnicodeEmoji(char)) {
            foundEmojis.push(char);
        }
    }

    if (foundEmojis.length > 0) {
        failureCount++;
        console.log(`Iteration ${i}: FAILED`);
        console.log(`  Input: ${input}`);
        console.log(`  Output: ${output}`);
        console.log(`  Found emojis: ${foundEmojis.map(e => `0x${e.codePointAt(0).toString(16)}`).join(', ')}`);
        
        // Check if the emojis are actually in the output
        console.log(`  Detailed check:`);
        for (let j = 0; j < output.length; j++) {
            const char = output[j];
            const codePoint = char.codePointAt(0);
            if (codePoint > 0x7F) {
                console.log(`    [${j}]: 0x${codePoint.toString(16)} (${char})`);
            }
        }
        console.log();
    }
}

console.log(`\nTotal failures: ${failureCount}`);
