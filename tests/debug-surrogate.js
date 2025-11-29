#!/usr/bin/env node

// Test surrogate pair handling

// Create a string with an emoji
const emoji = String.fromCodePoint(0x1F600); // 😀
const text = 'hello' + emoji + 'world';

console.log('Original text:', text);
console.log('Original text length:', text.length);
console.log('Original text charCodes:', Array.from(text).map(c => '0x' + c.charCodeAt(0).toString(16)).join(', '));

// Now filter it
const filtered = Array.from(text)
    .filter(char => char.codePointAt(0) < 0x1F600 || char.codePointAt(0) > 0x1F64F)
    .join('');

console.log('\nFiltered text:', filtered);
console.log('Filtered text length:', filtered.length);
console.log('Filtered text charCodes:', Array.from(filtered).map(c => '0x' + c.charCodeAt(0).toString(16)).join(', '));

// Check if the filtered text has any emojis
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
for (const char of Array.from(filtered)) {
    if (isUnicodeEmoji(char)) {
        foundEmojis.push(char);
    }
}

console.log('\nFound emojis in filtered text:', foundEmojis);
console.log('Found emoji count:', foundEmojis.length);
