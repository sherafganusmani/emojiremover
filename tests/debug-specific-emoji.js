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

// Test specific emojis
const testEmojis = [
    0x1f500,  // 🔀
    0x1f62f   // 😯
];

testEmojis.forEach(codePoint => {
    const emoji = String.fromCodePoint(codePoint);
    const text = 'hello' + emoji + 'world';
    const cleaned = cleanText(text);
    
    console.log(`Emoji: 0x${codePoint.toString(16)} ('${emoji}')`);
    console.log(`  Input: '${text}'`);
    console.log(`  Output: '${cleaned}'`);
    console.log(`  Emoji removed: ${!cleaned.includes(emoji)}`);
    console.log();
});

// Check the emoji ranges in cleanText
console.log('Emoji ranges in cleanText:');
const emojiRanges = [
    [0x1F600, 0x1F64F],  // Emoticons
    [0x1F300, 0x1F5FF],  // Miscellaneous Symbols and Pictographs
    [0x1F680, 0x1F6FF],  // Transport and Map Symbols
    [0x1F900, 0x1F9FF],  // Supplemental Symbols and Pictographs
    [0x1F1E0, 0x1F1FF],  // Flags
    [0x2600, 0x26FF],    // Miscellaneous Symbols
    [0x2700, 0x27BF]     // Dingbats
];

testEmojis.forEach(codePoint => {
    let found = false;
    for (const [start, end] of emojiRanges) {
        if (codePoint >= start && codePoint <= end) {
            console.log(`0x${codePoint.toString(16)} is in range [0x${start.toString(16)}, 0x${end.toString(16)}]`);
            found = true;
            break;
        }
    }
    if (!found) {
        console.log(`0x${codePoint.toString(16)} is NOT in any range`);
    }
});
