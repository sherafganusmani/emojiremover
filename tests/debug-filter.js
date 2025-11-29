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

// Test with a specific case
const input = '{LyOoaakIJyV7g;SGLxUL!NtPyV7g;SGLxUL!NtPp]SjGl';
console.log('Input:', input);
console.log('Input length:', input.length);

const output = cleanText(input);
console.log('Output:', output);
console.log('Output length:', output.length);

// Check for emojis in output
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

console.log('Found emojis:', foundEmojis);
console.log('Found emoji count:', foundEmojis.length);

// Check each character
console.log('\nCharacter analysis:');
for (let i = 0; i < output.length; i++) {
    const code = output.charCodeAt(i);
    console.log(`[${i}]: 0x${code.toString(16)} (${String.fromCharCode(code)})`);
}
