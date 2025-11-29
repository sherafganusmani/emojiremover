// Test runner for saveHistory function
const fs = require('fs');
const path = require('path');

// Mock localStorage for Node.js environment
global.localStorage = {
    data: {},
    getItem(key) {
        return this.data[key] || null;
    },
    setItem(key, value) {
        this.data[key] = value;
    },
    removeItem(key) {
        delete this.data[key];
    },
    clear() {
        this.data = {};
    }
};

// Mock confirm for Node.js
global.confirm = () => true;

// Read and execute app.js
const appCode = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
const nodeCompatibleCode = appCode.replace(
    /document\.addEventListener\('DOMContentLoaded'[\s\S]*?\}\);/,
    ''
);
eval(nodeCompatibleCode);

// Simple test runner
let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        passed++;
        console.log(`✓ ${name}`);
    } catch (error) {
        failed++;
        console.error(`✗ ${name}`);
        console.error(`  ${error.message}\n`);
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
}

// Tests for saveHistory
console.log('Testing saveHistory() function...\n');

test('saveHistory: saves text with timestamp to localStorage', () => {
    localStorage.clear();
    
    const testText = 'Hello World';
    const result = saveHistory(testText);
    
    assert(result === true, 'Should return true on successful save');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    assert(stored !== null, 'Should store data in localStorage');
    
    const history = JSON.parse(stored);
    assert(Array.isArray(history), 'Stored data should be an array');
    assert(history.length === 1, 'Should have one entry');
    assert(history[0].text === testText, 'Should store the text');
    assert(typeof history[0].timestamp === 'number', 'Should store a timestamp');
});

test('saveHistory: rejects invalid input', () => {
    localStorage.clear();
    
    assert(saveHistory(null) === false, 'Should reject null');
    assert(saveHistory(undefined) === false, 'Should reject undefined');
    assert(saveHistory(123) === false, 'Should reject non-string');
});

test('saveHistory: adds new entries to beginning of history', () => {
    localStorage.clear();
    
    saveHistory('First');
    saveHistory('Second');
    saveHistory('Third');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    const history = JSON.parse(stored);
    
    assert(history.length === 3, 'Should have three entries');
    assert(history[0].text === 'Third', 'Most recent should be first');
    assert(history[1].text === 'Second', 'Second entry should be second');
    assert(history[2].text === 'First', 'Oldest should be last');
});

test('saveHistory: limits history to MAX_HISTORY_ENTRIES', () => {
    localStorage.clear();
    
    // Save more than MAX_HISTORY_ENTRIES (50)
    for (let i = 0; i < 60; i++) {
        saveHistory(`Entry ${i}`);
    }
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    const history = JSON.parse(stored);
    
    assert(history.length === 50, 'Should limit to 50 entries');
    assert(history[0].text === 'Entry 59', 'Should keep most recent entries');
});

test('saveHistory: handles QuotaExceededError gracefully', () => {
    localStorage.clear();
    
    // Mock localStorage to throw QuotaExceededError
    const originalSetItem = localStorage.setItem;
    let callCount = 0;
    localStorage.setItem = function(key, value) {
        callCount++;
        if (callCount > 1) {
            const error = new Error('QuotaExceededError');
            error.name = 'QuotaExceededError';
            error.code = 22;
            throw error;
        }
        originalSetItem.call(this, key, value);
    };
    
    // First save should succeed
    const result1 = saveHistory('First');
    assert(result1 === true, 'First save should succeed');
    
    // Second save should fail gracefully
    const result2 = saveHistory('Second');
    assert(result2 === false, 'Should return false on QuotaExceededError');
    
    // Restore original setItem
    localStorage.setItem = originalSetItem;
});

test('saveHistory: stores only text and timestamp (no user data)', () => {
    localStorage.clear();
    
    const testText = 'Test content';
    saveHistory(testText);
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    const history = JSON.parse(stored);
    const entry = history[0];
    
    // Check that entry only has text and timestamp
    const keys = Object.keys(entry);
    assert(keys.length === 2, 'Entry should have exactly 2 fields');
    assert(keys.includes('text'), 'Entry should have text field');
    assert(keys.includes('timestamp'), 'Entry should have timestamp field');
});

test('saveHistory: handles localStorage.setItem errors gracefully', () => {
    localStorage.clear();
    
    // Mock localStorage.setItem to throw a generic error
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
        throw new Error('Storage operation failed');
    };
    
    // Should handle error gracefully
    const result = saveHistory('Test');
    assert(result === false, 'Should return false when setItem throws error');
    
    // Restore original setItem
    localStorage.setItem = originalSetItem;
});

test('loadHistory: handles localStorage.getItem errors gracefully', () => {
    localStorage.clear();
    
    // Mock localStorage.getItem to throw an error
    const originalGetItem = localStorage.getItem;
    localStorage.getItem = function(key) {
        throw new Error('Storage operation failed');
    };
    
    // Should return empty array when getItem throws error
    const result = loadHistory();
    assert(Array.isArray(result), 'Should return an array');
    assert(result.length === 0, 'Should return empty array when getItem throws error');
    
    // Restore original getItem
    localStorage.getItem = originalGetItem;
});

test('loadHistory: handles corrupted JSON data gracefully', () => {
    localStorage.clear();
    
    // Store corrupted JSON
    localStorage.data['emoji_cleaner_history'] = 'invalid json {]';
    
    // Should return empty array for corrupted data
    const result = loadHistory();
    assert(Array.isArray(result), 'Should return an array');
    assert(result.length === 0, 'Should return empty array for corrupted data');
});

test('loadHistory: filters out entries with missing required fields', () => {
    localStorage.clear();
    
    // Create history with some invalid entries
    const invalidHistory = [
        { text: 'Valid 1', timestamp: 123456 },
        { text: 'Missing timestamp' },  // Missing timestamp
        { timestamp: 789012 },  // Missing text
        { text: 'Valid 2', timestamp: 345678 },
        { text: 'Invalid type', timestamp: 'not a number' }  // Invalid timestamp type
    ];
    
    localStorage.setItem('emoji_cleaner_history', JSON.stringify(invalidHistory));
    
    const result = loadHistory();
    assert(result.length === 2, 'Should filter out invalid entries');
    assert(result[0].text === 'Valid 1', 'Should keep first valid entry');
    assert(result[1].text === 'Valid 2', 'Should keep second valid entry');
});

test('clearHistory: handles localStorage.removeItem errors gracefully', () => {
    localStorage.clear();
    
    // First save something
    saveHistory('Test');
    
    // Mock localStorage.removeItem to throw an error
    const originalRemoveItem = localStorage.removeItem;
    const originalConfirm = global.confirm;
    global.confirm = () => true;  // Mock confirm to return true
    
    localStorage.removeItem = function(key) {
        throw new Error('Storage operation failed');
    };
    
    // Should handle error gracefully
    const result = clearHistory();
    assert(result === false, 'Should return false when removeItem throws error');
    
    // Restore original functions
    localStorage.removeItem = originalRemoveItem;
    global.confirm = originalConfirm;
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
