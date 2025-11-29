// Manual verification of Property 7 logic
// This script manually tests the chronological ordering property

// Mock localStorage
const mockStorage = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = value; },
    removeItem(key) { delete this.data[key]; },
    clear() { this.data = {}; }
};

// Replace global localStorage
global.localStorage = mockStorage;
global.confirm = () => true;

// Load app.js
const fs = require('fs');
const appCode = fs.readFileSync('./src/app.js', 'utf8');
eval(appCode);

console.log('=== Manual Verification of Property 7 ===\n');

// Test 1: Save multiple entries and verify chronological order
console.log('Test 1: Save 3 entries and verify descending timestamp order');
localStorage.clear();

const texts = ['First', 'Second', 'Third'];
const timestamps = [];

for (let i = 0; i < texts.length; i++) {
    saveHistory(texts[i]);
    // Small delay to ensure different timestamps
    const now = Date.now();
    timestamps.push(now);
    console.log(`  Saved "${texts[i]}" at timestamp ${now}`);
}

const history = loadHistory();
console.log('\nLoaded history:');
history.forEach((entry, idx) => {
    console.log(`  [${idx}] text="${entry.text}", timestamp=${entry.timestamp}`);
});

// Verify chronological order (descending)
let isChronological = true;
for (let i = 0; i < history.length - 1; i++) {
    if (history[i].timestamp < history[i + 1].timestamp) {
        isChronological = false;
        console.log(`\n✗ FAILED: Entry ${i} has timestamp ${history[i].timestamp} < Entry ${i+1} timestamp ${history[i+1].timestamp}`);
        break;
    }
}

if (isChronological) {
    console.log('\n✓ PASSED: Timestamps are in descending order (most recent first)');
}

// Test 2: Verify text order matches save order (reversed)
console.log('\n\nTest 2: Verify text order is reversed (most recent first)');
const expectedOrder = ['Third', 'Second', 'First'];
let textOrderCorrect = true;

for (let i = 0; i < history.length; i++) {
    if (history[i].text !== expectedOrder[i]) {
        textOrderCorrect = false;
        console.log(`✗ FAILED: Expected "${expectedOrder[i]}" at position ${i}, got "${history[i].text}"`);
        break;
    }
}

if (textOrderCorrect) {
    console.log('✓ PASSED: Text order is correct (most recent first)');
}

// Test 3: Verify all entries have valid timestamps
console.log('\n\nTest 3: Verify all entries have valid timestamps');
let allValid = true;

for (let i = 0; i < history.length; i++) {
    if (typeof history[i].timestamp !== 'number' || history[i].timestamp <= 0) {
        allValid = false;
        console.log(`✗ FAILED: Entry ${i} has invalid timestamp: ${history[i].timestamp}`);
        break;
    }
}

if (allValid) {
    console.log('✓ PASSED: All entries have valid timestamps');
}

console.log('\n=== Verification Complete ===');
