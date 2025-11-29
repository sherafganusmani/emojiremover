#!/usr/bin/env node

// Test emoji generation and handling

function generateUnicodeEmoji() {
    const emojiRanges = [
        { start: 0x1F600, end: 0x1F64F },  // Emoticons
        { start: 0x1F300, end: 0x1F5FF },  // Miscellaneous Symbols and Pictographs
        { start: 0x1F680, end: 0x1F6FF },  // Transport and Map Symbols
        { start: 0x1F900, end: 0x1F9FF },  // Supplemental Symbols and Pictographs
        { start: 0x1F1E0, end: 0x1F1FF },  // Flags (Regional Indicator Symbols)
        { start: 0x2600, end: 0x26FF },    // Miscellaneous Symbols
        { start: 0x2700, end: 0x27BF }     // Dingbats
    ];

    const range = emojiRanges[Math.floor(Math.random() * emojiRanges.length)];
    const codePoint = range.start + Math.floor(Math.random() * (range.end - range.start + 1));
    return String.fromCodePoint(codePoint);
}

// Generate some emojis
console.log('Generated emojis:');
for (let i = 0; i < 5; i++) {
    const emoji = generateUnicodeEmoji();
    console.log(`Emoji ${i}: '${emoji}' (codePoint: 0x${emoji.codePointAt(0).toString(16)}, length: ${emoji.length})`);
}

// Test string slicing with emojis
console.log('\nTesting string slicing with emojis:');
let text = 'hello';
const emoji = generateUnicodeEmoji();
console.log(`Original text: '${text}'`);
console.log(`Emoji to insert: '${emoji}' (codePoint: 0x${emoji.codePointAt(0).toString(16)})`);

const position = 2;
text = text.slice(0, position) + emoji + text.slice(position);
console.log(`After insertion at position ${position}: '${text}'`);
console.log(`Text length: ${text.length}`);
console.log(`Text.charCodeAt(2): 0x${text.charCodeAt(2).toString(16)}`);
console.log(`Text.charCodeAt(3): 0x${text.charCodeAt(3).toString(16)}`);
console.log(`Text.codePointAt(2): 0x${text.codePointAt(2).toString(16)}`);

// Test Array.from
console.log('\nTesting Array.from:');
const chars = Array.from(text);
console.log(`Array.from(text).length: ${chars.length}`);
chars.forEach((char, i) => {
    console.log(`  [${i}]: '${char}' (codePoint: 0x${char.codePointAt(0).toString(16)})`);
});
