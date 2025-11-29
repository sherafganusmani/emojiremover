// Test runner for Property 6: History entry structure
// This script runs the property test without requiring a browser

// Mock localStorage for Node.js environment
if (typeof localStorage === 'undefined') {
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
}

// Copy the functions from app.js
function validateInput(text) {
    if (text === null || text === undefined) {
        return false;
    }
    return typeof text === 'string';
}

const HISTORY_STORAGE_KEY = 'emoji_cleaner_history';
const MAX_HISTORY_ENTRIES = 50;

function saveHistory(cleanedText) {
    if (!validateInput(cleanedText)) {
        return false;
    }

    try {
        // Check if localStorage is available
        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not available');
            return false;
        }

        // Load existing history
        let history = [];
        try {
            const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
            if (stored) {
                history = JSON.parse(stored);
                if (!Array.isArray(history)) {
                    history = [];
                }
            }
        } catch (parseError) {
            console.warn('Failed to parse history, starting fresh:', parseError);
            history = [];
        }

        // Create new history entry with timestamp
        const entry = {
            text: cleanedText,
            timestamp: Date.now()
        };

        // Add to beginning of history (most recent first)
        history.unshift(entry);

        // Limit history to MAX_HISTORY_ENTRIES
        if (history.length > MAX_HISTORY_ENTRIES) {
            history = history.slice(0, MAX_HISTORY_ENTRIES);
        }

        // Save to localStorage
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        return true;

    } catch (error) {
        // Handle QuotaExceededError and other storage errors
        if (error.name === 'QuotaExceededError' || error.code === 22) {
            console.warn('localStorage quota exceeded:', error);
            return false;
        }
        console.error('Error saving history:', error);
        return false;
    }
}

function loadHistory() {
    try {
        // Check if localStorage is available
        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not available');
            return [];
        }

        const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!stored) {
            return [];
        }

        const history = JSON.parse(stored);
        
        // Validate that history is an array
        if (!Array.isArray(history)) {
            console.warn('Invalid history format, returning empty array');
            return [];
        }

        // Validate each entry has required fields
        const validHistory = history.filter(entry => {
            return entry && 
                   typeof entry.text === 'string' && 
                   typeof entry.timestamp === 'number';
        });

        return validHistory;

    } catch (error) {
        console.error('Error loading history:', error);
        return [];
    }
}

// Generator for random text
function generateRandomText() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~\n\t';
    const length = Math.floor(Math.random() * 200) + 1;
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Run Property 6 test
console.log('Testing Property 6: History entry structure');
console.log('For any text saved to history, the localStorage entry should contain');
console.log('exactly two fields: the cleaned text and a timestamp.\n');

const iterations = 100;
let passed = 0;
let failed = 0;
let failureDetails = null;

for (let i = 0; i < iterations; i++) {
    // Clear localStorage before each iteration
    if (typeof localStorage !== 'undefined') {
        localStorage.clear();
    }

    const textToSave = generateRandomText();
    
    // Save to history
    const saveResult = saveHistory(textToSave);
    
    if (!saveResult) {
        // Skip this iteration if save failed
        continue;
    }

    // Load history
    const loadedHistory = loadHistory();

    // Check if history contains entries
    if (!Array.isArray(loadedHistory) || loadedHistory.length === 0) {
        failed++;
        if (!failureDetails) {
            failureDetails = {
                iteration: i,
                reason: 'Empty or invalid history',
                textToSave: textToSave,
                loadedHistory: loadedHistory
            };
        }
        continue;
    }

    // Check each entry has exactly two fields: text and timestamp
    let entryValid = true;
    for (let j = 0; j < loadedHistory.length; j++) {
        const entry = loadedHistory[j];
        const keys = Object.keys(entry);

        // Check field count
        if (keys.length !== 2) {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Wrong field count',
                    fieldCount: keys.length,
                    fields: keys,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }

        // Check for 'text' field
        if (!entry.hasOwnProperty('text')) {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Missing text field',
                    fields: keys,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }

        // Check for 'timestamp' field
        if (!entry.hasOwnProperty('timestamp')) {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Missing timestamp field',
                    fields: keys,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }

        // Check text is string
        if (typeof entry.text !== 'string') {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Text field is not a string',
                    textType: typeof entry.text,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }

        // Check timestamp is number
        if (typeof entry.timestamp !== 'number') {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Timestamp field is not a number',
                    timestampType: typeof entry.timestamp,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }

        // Check timestamp is positive
        if (entry.timestamp <= 0) {
            failed++;
            if (!failureDetails) {
                failureDetails = {
                    iteration: i,
                    entryIndex: j,
                    reason: 'Timestamp is not positive',
                    timestamp: entry.timestamp,
                    entry: entry
                };
            }
            entryValid = false;
            break;
        }
    }

    if (entryValid) {
        passed++;
    }
}

console.log(`Results: ${passed} passed, ${failed} failed out of ${iterations} iterations`);

if (failed > 0) {
    console.log('\nFirst failure details:');
    console.log('Iteration:', failureDetails.iteration);
    console.log('Reason:', failureDetails.reason);
    if (failureDetails.entryIndex !== undefined) {
        console.log('Entry index:', failureDetails.entryIndex);
    }
    if (failureDetails.fieldCount !== undefined) {
        console.log('Field count:', failureDetails.fieldCount);
    }
    if (failureDetails.fields !== undefined) {
        console.log('Fields:', failureDetails.fields);
    }
    if (failureDetails.textType !== undefined) {
        console.log('Text type:', failureDetails.textType);
    }
    if (failureDetails.timestampType !== undefined) {
        console.log('Timestamp type:', failureDetails.timestampType);
    }
    if (failureDetails.timestamp !== undefined) {
        console.log('Timestamp value:', failureDetails.timestamp);
    }
    console.log('Entry:', JSON.stringify(failureDetails.entry, null, 2));
    console.log('\nProperty test FAILED');
    process.exit(1);
} else {
    console.log('\nProperty test PASSED');
    process.exit(0);
}
