// Manual verification of core functions
// This script tests the implementation without Node.js dependencies

// Copy the functions from app.js
function validateInput(text) {
    if (text === null || text === undefined) {
        return false;
    }
    return typeof text === 'string';
}

function detectEmoji(text) {
    if (!validateInput(text)) {
        return false;
    }

    // Unicode emoji ranges
    const emojiRanges = [
        /[\u1F600-\u1F64F]/g,  // Emoticons
        /[\u1F300-\u1F5FF]/g,  // Miscellaneous Symbols and Pictographs
        /[\u1F680-\u1F6FF]/g,  // Transport and Map Symbols
        /[\u1F900-\u1F9FF]/g,  // Supplemental Symbols and Pictographs
        /[\u1F1E0-\u1F1FF]/g,  // Flags (Regional Indicator Symbols)
        /[\u2600-\u26FF]/g,    // Miscellaneous Symbols
        /[\u2700-\u27BF]/g,    // Dingbats
        /[\uFE0F]/g,           // Emoji variation selector
        /[\u200D]/g            // Zero-width joiner
    ];

    // Emojified characters (common symbols used as emojis)
    const emojifiedChars = /[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇]/g;

    // Check if any emoji pattern matches
    for (const range of emojiRanges) {
        if (range.test(text)) {
            return true;
        }
    }

    return emojifiedChars.test(text);
}

function cleanText(text) {
    if (!validateInput(text)) {
        return '';
    }

    // Unicode emoji ranges to remove
    let cleaned = text
        .replace(/[\u1F600-\u1F64F]/g, '')  // Emoticons
        .replace(/[\u1F300-\u1F5FF]/g, '')  // Miscellaneous Symbols and Pictographs
        .replace(/[\u1F680-\u1F6FF]/g, '')  // Transport and Map Symbols
        .replace(/[\u1F900-\u1F9FF]/g, '')  // Supplemental Symbols and Pictographs
        .replace(/[\u1F1E0-\u1F1FF]/g, '')  // Flags (Regional Indicator Symbols)
        .replace(/[\u2600-\u26FF]/g, '')    // Miscellaneous Symbols
        .replace(/[\u2700-\u27BF]/g, '')    // Dingbats
        .replace(/[\uFE0F]/g, '')           // Emoji variation selector
        .replace(/[\u200D]/g, '')           // Zero-width joiner
        .replace(/[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇]/g, ''); // Emojified characters

    return cleaned;
}

// Test cases
console.log('=== Testing validateInput ===');
console.log('validateInput("hello"):', validateInput('hello')); // true
console.log('validateInput(""):', validateInput('')); // true
console.log('validateInput(null):', validateInput(null)); // false
console.log('validateInput(undefined):', validateInput(undefined)); // false

console.log('\n=== Testing detectEmoji ===');
console.log('detectEmoji("Hello 😀"):', detectEmoji('Hello 😀')); // true
console.log('detectEmoji("Done ✅"):', detectEmoji('Done ✅')); // true
console.log('detectEmoji("Hello World"):', detectEmoji('Hello World')); // false

console.log('\n=== Testing cleanText ===');
console.log('cleanText("Hello 😀 World"):', JSON.stringify(cleanText('Hello 😀 World'))); // "Hello  World"
console.log('cleanText("Done ✅"):', JSON.stringify(cleanText('Done ✅'))); // "Done "
console.log('cleanText("Hello World"):', JSON.stringify(cleanText('Hello World'))); // "Hello World"

console.log('\n=== Testing Property 4: Identity property ===');
// Test that emoji-free text is unchanged
const testCases = [
    'Hello World',
    'Test 123',
    'Hello, World!',
    'The quick brown fox',
    'abc123!@#'
];

let allPass = true;
testCases.forEach(testCase => {
    const result = cleanText(testCase);
    const pass = result === testCase;
    console.log(`cleanText("${testCase}") === "${testCase}": ${pass}`);
    if (!pass) {
        console.log(`  Expected: "${testCase}"`);
        console.log(`  Got: "${result}"`);
        allPass = false;
    }
});

console.log('\nProperty 4 test:', allPass ? 'PASSED' : 'FAILED');
