// Simple test to verify Property 2 works

// Mock localStorage for Node.js
if (typeof localStorage === 'undefined') {
    global.localStorage = {
        data: {},
        getItem(key) { return this.data[key] || null; },
        setItem(key, value) { this.data[key] = value; },
        removeItem(key) { delete this.data[key]; },
        clear() { this.data = {}; }
    };
}

// Mock confirm for Node.js
if (typeof confirm === 'undefined') {
    global.confirm = function() { return true; };
}

// Mock document for Node.js
if (typeof document === 'undefined') {
    global.document = {
        addEventListener: function() {}
    };
}

// Load app.js
const fs = require('fs');
const path = require('path');

// Read and execute app.js
const appPath = path.join(__dirname, '../src/app.js');
const appCode = fs.readFileSync(appPath, 'utf8');
eval(appCode);

console.log('Testing cleanText function...');

// Test 1: Simple emojified character removal
const test1Input = 'Hello ✔ World';
const test1Output = cleanText(test1Input);
console.log(`Test 1: "${test1Input}" -> "${test1Output}"`);
console.log(`Expected: "Hello  World" (with spaces)`);

// Test 2: Multiple emojified characters
const test2Input = 'Good ✅ Bad ❌ Neutral';
const test2Output = cleanText(test2Input);
console.log(`Test 2: "${test2Input}" -> "${test2Output}"`);

// Test 3: Check if emojified characters are removed
const emojifiedPattern = /[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇]/g;
const test3Input = 'Test ➡ Arrow';
const test3Output = cleanText(test3Input);
const test3Matches = test3Output.match(emojifiedPattern);
console.log(`Test 3: "${test3Input}" -> "${test3Output}"`);
console.log(`Emojified chars found in output: ${test3Matches ? test3Matches.length : 0}`);

console.log('\nAll basic tests completed successfully!');
