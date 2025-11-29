#!/usr/bin/env node

// Load test code
const fs = require('fs');
let testCode = fs.readFileSync('./tests/property-tests.js', 'utf8');
testCode = testCode.split('if (typeof window !== \'undefined\')')[0];
testCode = testCode.replace(/^const PropertyTestRunner/m, 'var PropertyTestRunner');
eval(testCode);

// Generate some text with emojis and check for broken pairs
console.log('Checking generated text for broken surrogate pairs...\n');

for (let i = 0; i < 10; i++) {
    const text = generateTextWithUnicodeEmojis();
    
    // Check for broken surrogate pairs
    let hasBrokenPairs = false;
    for (let j = 0; j < text.length; j++) {
        const code = text.charCodeAt(j);
        // High surrogate without low surrogate
        if (code >= 0xD800 && code <= 0xDBFF) {
            const nextCode = text.charCodeAt(j + 1);
            if (nextCode < 0xDC00 || nextCode > 0xDFFF) {
                hasBrokenPairs = true;
                console.log(`Iteration ${i}: Found broken high surrogate at position ${j}`);
                console.log(`  High: 0x${code.toString(16)}, Next: 0x${nextCode.toString(16)}`);
            }
        }
        // Low surrogate without high surrogate
        if (code >= 0xDC00 && code <= 0xDFFF) {
            const prevCode = text.charCodeAt(j - 1);
            if (prevCode < 0xD800 || prevCode > 0xDBFF) {
                hasBrokenPairs = true;
                console.log(`Iteration ${i}: Found broken low surrogate at position ${j}`);
                console.log(`  Prev: 0x${prevCode.toString(16)}, Low: 0x${code.toString(16)}`);
            }
        }
    }
    
    if (!hasBrokenPairs) {
        console.log(`Iteration ${i}: OK (no broken pairs)`);
    }
}
