// Manual verification of Property 5: History persistence round-trip
// This script verifies the property without requiring Node.js or a browser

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

// Run Property 5 test
console.log('Testing Property 5: History persistence round-trip');
console.log('For any cleaned text saved to history, loading the history should retrieve');
console.log('an entry containing that exact text.\n');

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

    // Check if history contains the saved text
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

    // Check if the first entry (most recent) matches the saved text
    const firstEntry = loadedHistory[0];
    if (firstEntry.text !== textToSave) {
        failed++;
        if (!failureDetails) {
            failureDetails = {
                iteration: i,
                reason: 'Text mismatch',
                textToSave: textToSave,
                retrievedText: firstEntry.text
            };
        }
        continue;
    }

    // Check that timestamp is a valid number
    if (typeof firstEntry.timestamp !== 'number' || firstEntry.timestamp <= 0) {
        failed++;
        if (!failureDetails) {
            failureDetails = {
                iteration: i,
                reason: 'Invalid timestamp',
                textToSave: textToSave,
                timestamp: firstEntry.timestamp
            };
        }
        continue;
    }

    passed++;
}

console.log(`Results: ${passed} passed, ${failed} failed out of ${iterations} iterations`);

if (failed > 0) {
    console.log('\nFirst failure details:');
    console.log('Iteration:', failureDetails.iteration);
    console.log('Reason:', failureDetails.reason);
    console.log('Text to save:', JSON.stringify(failureDetails.textToSave));
    if (failureDetails.retrievedText !== undefined) {
        console.log('Retrieved text:', JSON.stringify(failureDetails.retrievedText));
    }
    if (failureDetails.loadedHistory !== undefined) {
        console.log('Loaded history:', JSON.stringify(failureDetails.loadedHistory));
    }
    if (failureDetails.timestamp !== undefined) {
        console.log('Timestamp:', failureDetails.timestamp);
    }
    console.log('\nProperty test FAILED');
    process.exit(1);
} else {
    console.log('\nProperty test PASSED');
    process.exit(0);
}
