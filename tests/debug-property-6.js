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
    console.log('saveHistory called with:', cleanedText);
    if (!validateInput(cleanedText)) {
        console.log('Invalid input');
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
        console.log('Saved successfully');
        return true;

    } catch (error) {
        console.log('Error:', error);
        return false;
    }
}

function loadHistory() {
    console.log('loadHistory called');
    try {
        const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!stored) {
            console.log('No stored history');
            return [];
        }

        const history = JSON.parse(stored);
        
        if (!Array.isArray(history)) {
            console.log('History is not an array');
            return [];
        }

        const validHistory = history.filter(entry => {
            return entry && 
                   typeof entry.text === 'string' && 
                   typeof entry.timestamp === 'number';
        });

        console.log('Loaded history:', validHistory);
        return validHistory;

    } catch (error) {
        console.log('Error loading:', error);
        return [];
    }
}

console.log('Starting test...');
localStorage.clear();
console.log('Cleared localStorage');

const testText = 'Hello World';
console.log('Saving:', testText);
const saveResult = saveHistory(testText);
console.log('Save result:', saveResult);

console.log('Loading history...');
const history = loadHistory();
console.log('Loaded:', history);

if (history.length > 0) {
    const entry = history[0];
    const keys = Object.keys(entry);
    console.log('Entry keys:', keys);
    console.log('Entry:', entry);
    console.log('Keys length:', keys.length);
    console.log('Has text:', entry.hasOwnProperty('text'));
    console.log('Has timestamp:', entry.hasOwnProperty('timestamp'));
}

console.log('Test complete');
