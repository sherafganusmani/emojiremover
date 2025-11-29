#!/usr/bin/env node

// Test Unicode range matching
const text = 'abc123';

console.log('Testing Unicode range matching:');
console.log('Input:', text);

// Test each range individually
const ranges = [
    { name: 'Emoticons', pattern: /[\u1F600-\u1F64F]/g },
    { name: 'Misc Symbols', pattern: /[\u1F300-\u1F5FF]/g },
    { name: 'Transport', pattern: /[\u1F680-\u1F6FF]/g },
    { name: 'Supplemental', pattern: /[\u1F900-\u1F9FF]/g },
    { name: 'Flags', pattern: /[\u1F1E0-\u1F1FF]/g },
    { name: 'Misc Symbols 2', pattern: /[\u2600-\u26FF]/g },
    { name: 'Dingbats', pattern: /[\u2700-\u27BF]/g },
    { name: 'Variation Selector', pattern: /[\uFE0F]/g },
    { name: 'Zero-width Joiner', pattern: /[\u200D]/g }
];

ranges.forEach(range => {
    const matches = text.match(range.pattern);
    console.log(`${range.name}: ${matches ? matches.length + ' matches' : 'no matches'}`);
});

// Now test the actual cleanText function
console.log('\n\nTesting cleanText function:');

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

const testCases = [
    'abc123',
    'hello world',
    '😀',
    'hello 😀 world',
    '✓',
    'test✓case'
];

testCases.forEach(test => {
    const result = cleanText(test);
    console.log(`cleanText('${test}') = '${result}'`);
});
