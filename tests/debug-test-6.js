// Debug test for Property 6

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
            history = [];
        }

        const entry = {
            text: cleanedText,
            timestamp: Date.now()
        };

        history.unshift(entry);

        if (history.length > MAX_HISTORY_ENTRIES) {
            history = history.slice(0, MAX_HISTORY_ENTRIES);
        }

        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        return true;

    } catch (error) {
        return false;
    }
}

function loadHistory() {
    try {
        const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!stored) {
            return [];
        }

        const history = JSON.parse(stored);
        
        if (!Array.isArray(history)) {
            return [];
        }

        const validHistory = history.filter(entry => {
            return entry && 
                   typeof entry.text === 'string' && 
                   typeof entry.timestamp === 'number';
        });

        return validHistory;

    } catch (error) {
        return [];
    }
}

// Test a single iteration
console.log('Starting test...');
localStorage.clear();
console.log('Cleared localStorage');

const testText = 'Hello World';
console.log('Saving text:', testText);

const saveResult = saveHistory(testText);
console.log('Save result:', saveResult);

const loadedHistory = loadHistory();
console.log('Loaded history:', JSON.stringify(loadedHistory, null, 2));

if (loadedHistory.length > 0) {
    const entry = loadedHistory[0];
    const keys = Object.keys(entry);
    console.log('Entry keys:', keys);
    console.log('Entry:', entry);
    console.log('Keys length:', keys.length);
    console.log('Has text:', entry.hasOwnProperty('text'));
    console.log('Has timestamp:', entry.hasOwnProperty('timestamp'));
    console.log('Text type:', typeof entry.text);
    console.log('Timestamp type:', typeof entry.timestamp);
    console.log('Timestamp value:', entry.timestamp);
}

console.log('Test complete');
