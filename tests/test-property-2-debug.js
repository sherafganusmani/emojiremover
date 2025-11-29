// Debug test to see what's happening

console.log('Starting debug test...');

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

console.log('localStorage mocked');

// Mock confirm for Node.js
if (typeof confirm === 'undefined') {
    global.confirm = function() { return true; };
}

console.log('confirm mocked');

// Mock document for Node.js
if (typeof document === 'undefined') {
    global.document = {
        addEventListener: function() {}
    };
}

console.log('document mocked');

// Load app.js
const fs = require('fs');
const path = require('path');

console.log('About to read app.js...');

// Read and execute app.js
const appPath = path.join(__dirname, '../src/app.js');
console.log(`App path: ${appPath}`);

const appCode = fs.readFileSync(appPath, 'utf8');
console.log(`App code length: ${appCode.length}`);
console.log('About to eval app code...');

eval(appCode);

console.log('App code evaluated successfully');
console.log('Testing cleanText function...');

const result = cleanText('Hello ✔ World');
console.log(`Result: "${result}"`);
