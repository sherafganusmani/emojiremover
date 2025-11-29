#!/usr/bin/env node

const fs = require('fs');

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

// Load app.js
let appCode = fs.readFileSync('./src/app.js', 'utf8');
appCode = appCode.replace(
    /document\.addEventListener\('DOMContentLoaded', function\(\) \{[\s\S]*?\}\);/,
    'try { document.addEventListener("DOMContentLoaded", function() {}); } catch (e) {}'
);
eval(appCode);

// Test the problematic input
const input = 'ao{n+hoX5g)(aXVBIbB;#tubXl16@XI:iT.nuV~J`P/A!\\-.8Y^eCs~5+maM/jO?]<#7#hmD/8$A=)p.2';
const output = cleanText(input);
console.log('Input:', input);
console.log('Output:', output);
console.log('Input length:', input.length);
console.log('Output length:', output.length);

// Check which characters are being removed
const removed = new Set();
for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (!output.includes(char)) {
        removed.add(char);
    }
}
console.log('Removed characters:', Array.from(removed).join(''));
console.log('Removed character codes:', Array.from(removed).map(c => c.charCodeAt(0)));

// Check the safe characters used in generateEmojiFreText
const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~';
console.log('\nSafe characters in generator:', safeChars);
console.log('Safe character count:', safeChars.length);

// Check which safe characters are being removed
const removedFromSafe = new Set();
for (let i = 0; i < safeChars.length; i++) {
    const char = safeChars[i];
    const test = cleanText(char);
    if (test !== char) {
        removedFromSafe.add(char);
    }
}
console.log('\nSafe characters that are being removed:', Array.from(removedFromSafe).join(''));
