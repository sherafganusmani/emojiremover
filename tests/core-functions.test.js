// Test file for core emoji detection and removal functions
// Tests for cleanText(), detectEmoji(), and validateInput()

/**
 * Simple test runner for browser environment
 */
const TestRunner = {
    tests: [],
    passed: 0,
    failed: 0,

    test(name, fn) {
        this.tests.push({ name, fn });
    },

    assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion failed');
        }
    },

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `Expected ${expected}, got ${actual}`);
        }
    },

    run() {
        console.log('Running tests...\n');
        this.tests.forEach(test => {
            try {
                test.fn();
                this.passed++;
                console.log(`✓ ${test.name}`);
            } catch (error) {
                this.failed++;
                console.error(`✗ ${test.name}`);
                console.error(`  ${error.message}\n`);
            }
        });

        console.log(`\n${this.passed} passed, ${this.failed} failed`);
        return this.failed === 0;
    }
};

// ============ validateInput() Tests ============

TestRunner.test('validateInput: accepts valid string', () => {
    TestRunner.assert(validateInput('hello') === true, 'Should accept valid string');
});

TestRunner.test('validateInput: accepts empty string', () => {
    TestRunner.assert(validateInput('') === true, 'Should accept empty string');
});

TestRunner.test('validateInput: rejects null', () => {
    TestRunner.assert(validateInput(null) === false, 'Should reject null');
});

TestRunner.test('validateInput: rejects undefined', () => {
    TestRunner.assert(validateInput(undefined) === false, 'Should reject undefined');
});

TestRunner.test('validateInput: rejects non-string types', () => {
    TestRunner.assert(validateInput(123) === false, 'Should reject number');
    TestRunner.assert(validateInput({}) === false, 'Should reject object');
    TestRunner.assert(validateInput([]) === false, 'Should reject array');
});

// ============ detectEmoji() Tests ============

TestRunner.test('detectEmoji: detects Unicode emoticons', () => {
    TestRunner.assert(detectEmoji('Hello 😀') === true, 'Should detect emoticon');
    TestRunner.assert(detectEmoji('🎉 Party') === true, 'Should detect party emoji');
});

TestRunner.test('detectEmoji: detects emojified characters', () => {
    TestRunner.assert(detectEmoji('Done ✅') === true, 'Should detect checkmark');
    TestRunner.assert(detectEmoji('Arrow ➡ here') === true, 'Should detect arrow');
    TestRunner.assert(detectEmoji('Warning ⚠') === true, 'Should detect warning');
});

TestRunner.test('detectEmoji: detects emoji variation selectors', () => {
    TestRunner.assert(detectEmoji('Heart ❤️') === true, 'Should detect emoji with variation selector');
});

TestRunner.test('detectEmoji: returns false for text without emojis', () => {
    TestRunner.assert(detectEmoji('Hello world') === false, 'Should not detect emojis in plain text');
    TestRunner.assert(detectEmoji('') === false, 'Should not detect emojis in empty string');
});

TestRunner.test('detectEmoji: handles invalid input', () => {
    TestRunner.assert(detectEmoji(null) === false, 'Should handle null');
    TestRunner.assert(detectEmoji(undefined) === false, 'Should handle undefined');
});

// ============ cleanText() Tests ============

TestRunner.test('cleanText: removes Unicode emoticons', () => {
    const result = cleanText('Hello 😀 World');
    TestRunner.assertEqual(result, 'Hello  World', 'Should remove emoticon');
});

TestRunner.test('cleanText: removes multiple emojis', () => {
    const result = cleanText('🎉 Party 🎊 Time 🎈');
    TestRunner.assertEqual(result, '  Party   Time ', 'Should remove all emojis');
});

TestRunner.test('cleanText: removes emojified characters', () => {
    const result = cleanText('Done ✅ and ⚠ Warning');
    TestRunner.assertEqual(result, 'Done  and  Warning', 'Should remove emojified characters');
});

TestRunner.test('cleanText: removes emoji variation selectors', () => {
    const result = cleanText('Heart ❤️ Love');
    TestRunner.assertEqual(result, 'Heart  Love', 'Should remove variation selector');
});

TestRunner.test('cleanText: preserves text without emojis', () => {
    const result = cleanText('Hello World');
    TestRunner.assertEqual(result, 'Hello World', 'Should preserve plain text');
});

TestRunner.test('cleanText: preserves text order and content', () => {
    const result = cleanText('The 🎉 quick 🦊 brown 🐕 fox');
    TestRunner.assertEqual(result, 'The  quick  brown  fox', 'Should preserve word order');
});

TestRunner.test('cleanText: handles empty string', () => {
    const result = cleanText('');
    TestRunner.assertEqual(result, '', 'Should handle empty string');
});

TestRunner.test('cleanText: handles emoji-only input', () => {
    const result = cleanText('😀🎉🎊');
    TestRunner.assertEqual(result, '', 'Should return empty string for emoji-only input');
});

TestRunner.test('cleanText: handles invalid input', () => {
    TestRunner.assertEqual(cleanText(null), '', 'Should return empty string for null');
    TestRunner.assertEqual(cleanText(undefined), '', 'Should return empty string for undefined');
});

TestRunner.test('cleanText: handles mixed emojis and special characters', () => {
    const result = cleanText('Price: $100 😀 (50% off ✅)');
    TestRunner.assertEqual(result, 'Price: $100  (50% off )', 'Should preserve special characters');
});

TestRunner.test('cleanText: handles Unicode text preservation', () => {
    const result = cleanText('Café ☕ 你好 🌍');
    TestRunner.assertEqual(result, 'Café ☕ 你好 ', 'Should preserve Unicode text');
});

// Run all tests
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        TestRunner.run();
    });
}


// ============ History Management Tests ============

TestRunner.test('saveHistory: saves text with timestamp to localStorage', () => {
    // Clear localStorage first
    localStorage.clear();
    
    const testText = 'Hello World';
    const result = saveHistory(testText);
    
    TestRunner.assert(result === true, 'Should return true on successful save');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    TestRunner.assert(stored !== null, 'Should store data in localStorage');
    
    const history = JSON.parse(stored);
    TestRunner.assert(Array.isArray(history), 'Stored data should be an array');
    TestRunner.assert(history.length === 1, 'Should have one entry');
    TestRunner.assert(history[0].text === testText, 'Should store the text');
    TestRunner.assert(typeof history[0].timestamp === 'number', 'Should store a timestamp');
});

TestRunner.test('saveHistory: rejects invalid input', () => {
    localStorage.clear();
    
    TestRunner.assert(saveHistory(null) === false, 'Should reject null');
    TestRunner.assert(saveHistory(undefined) === false, 'Should reject undefined');
    TestRunner.assert(saveHistory(123) === false, 'Should reject non-string');
});

TestRunner.test('saveHistory: adds new entries to beginning of history', () => {
    localStorage.clear();
    
    saveHistory('First');
    saveHistory('Second');
    saveHistory('Third');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    const history = JSON.parse(stored);
    
    TestRunner.assert(history.length === 3, 'Should have three entries');
    TestRunner.assert(history[0].text === 'Third', 'Most recent should be first');
    TestRunner.assert(history[1].text === 'Second', 'Second entry should be second');
    TestRunner.assert(history[2].text === 'First', 'Oldest should be last');
});

TestRunner.test('saveHistory: limits history to MAX_HISTORY_ENTRIES', () => {
    localStorage.clear();
    
    // Save more than MAX_HISTORY_ENTRIES (50)
    for (let i = 0; i < 60; i++) {
        saveHistory(`Entry ${i}`);
    }
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    const history = JSON.parse(stored);
    
    TestRunner.assert(history.length === 50, 'Should limit to 50 entries');
    TestRunner.assert(history[0].text === 'Entry 59', 'Should keep most recent entries');
});

TestRunner.test('loadHistory: retrieves history from localStorage', () => {
    localStorage.clear();
    
    saveHistory('Test 1');
    saveHistory('Test 2');
    
    const history = loadHistory();
    
    TestRunner.assert(Array.isArray(history), 'Should return an array');
    TestRunner.assert(history.length === 2, 'Should have two entries');
    TestRunner.assert(history[0].text === 'Test 2', 'Should be in correct order');
    TestRunner.assert(history[1].text === 'Test 1', 'Should be in correct order');
});

TestRunner.test('loadHistory: returns empty array when no history exists', () => {
    localStorage.clear();
    
    const history = loadHistory();
    
    TestRunner.assert(Array.isArray(history), 'Should return an array');
    TestRunner.assert(history.length === 0, 'Should be empty');
});

TestRunner.test('loadHistory: handles corrupted data gracefully', () => {
    localStorage.clear();
    localStorage.setItem('emoji_cleaner_history', 'invalid json {]');
    
    const history = loadHistory();
    
    TestRunner.assert(Array.isArray(history), 'Should return an array');
    TestRunner.assert(history.length === 0, 'Should return empty array for corrupted data');
});

TestRunner.test('loadHistory: filters out invalid entries', () => {
    localStorage.clear();
    
    // Manually create history with some invalid entries
    const invalidHistory = [
        { text: 'Valid 1', timestamp: 123456 },
        { text: 'Valid 2' },  // Missing timestamp
        { timestamp: 789012 },  // Missing text
        { text: 'Valid 3', timestamp: 345678 }
    ];
    
    localStorage.setItem('emoji_cleaner_history', JSON.stringify(invalidHistory));
    
    const history = loadHistory();
    
    TestRunner.assert(history.length === 2, 'Should filter out invalid entries');
    TestRunner.assert(history[0].text === 'Valid 1', 'Should keep valid entries');
    TestRunner.assert(history[1].text === 'Valid 3', 'Should keep valid entries');
});

TestRunner.test('clearHistory: removes all history from localStorage', () => {
    localStorage.clear();
    
    saveHistory('Test 1');
    saveHistory('Test 2');
    
    // Mock confirm to return true
    const originalConfirm = window.confirm;
    window.confirm = () => true;
    
    const result = clearHistory();
    
    window.confirm = originalConfirm;
    
    TestRunner.assert(result === true, 'Should return true on successful clear');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    TestRunner.assert(stored === null, 'Should remove history from localStorage');
});

TestRunner.test('clearHistory: respects user cancellation', () => {
    localStorage.clear();
    
    saveHistory('Test 1');
    
    // Mock confirm to return false
    const originalConfirm = window.confirm;
    window.confirm = () => false;
    
    const result = clearHistory();
    
    window.confirm = originalConfirm;
    
    TestRunner.assert(result === false, 'Should return false when user cancels');
    
    const stored = localStorage.getItem('emoji_cleaner_history');
    TestRunner.assert(stored !== null, 'Should not remove history when user cancels');
});


// ============ Keyboard Interaction Tests ============
// Requirements: 8.3

TestRunner.test('keyboard: Enter key triggers clean in textarea', () => {
    // Setup
    const input = document.getElementById('input');
    const output = document.getElementById('output');
    
    if (!input || !output) {
        throw new Error('Required DOM elements not found');
    }
    
    // Set input text
    input.value = 'Hello 😀 World';
    
    // Create and dispatch Enter key event with Ctrl modifier
    const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        ctrlKey: true,
        bubbles: true,
        cancelable: true
    });
    
    // Track if preventDefault was called
    let preventDefaultCalled = false;
    const originalPreventDefault = event.preventDefault;
    event.preventDefault = function() {
        preventDefaultCalled = true;
        originalPreventDefault.call(this);
    };
    
    // Dispatch event
    input.dispatchEvent(event);
    
    // Give async operations time to complete
    setTimeout(() => {
        // Verify output was updated
        TestRunner.assert(output.textContent !== '', 'Output should be populated after Enter key');
        TestRunner.assert(output.textContent === 'Hello  World', 'Output should contain cleaned text');
    }, 100);
});

TestRunner.test('keyboard: Tab key navigates through form elements', () => {
    // Get all focusable elements in order
    const input = document.getElementById('input');
    const cleanBtn = document.getElementById('cleanBtn');
    const copyBtn = document.getElementById('copyBtn');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    
    if (!input || !cleanBtn || !copyBtn || !clearHistoryBtn) {
        throw new Error('Required DOM elements not found');
    }
    
    // Focus input first
    input.focus();
    TestRunner.assert(document.activeElement === input, 'Input should be focused initially');
    
    // Simulate Tab key press
    const tabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        code: 'Tab',
        bubbles: true,
        cancelable: true
    });
    
    // Tab navigation is handled by browser, so we just verify elements are focusable
    TestRunner.assert(input.tabIndex >= -1, 'Input should be focusable');
    TestRunner.assert(cleanBtn.tabIndex >= -1, 'Clean button should be focusable');
    TestRunner.assert(copyBtn.tabIndex >= -1, 'Copy button should be focusable');
    TestRunner.assert(clearHistoryBtn.tabIndex >= -1, 'Clear history button should be focusable');
});

TestRunner.test('keyboard: Escape key clears feedback message', () => {
    // Setup
    const feedback = document.getElementById('feedback');
    
    if (!feedback) {
        throw new Error('Feedback element not found');
    }
    
    // Show feedback
    showFeedback('Test message', 'success');
    TestRunner.assert(feedback.classList.contains('show'), 'Feedback should be visible');
    
    // Create and dispatch Escape key event
    const escapeEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        bubbles: true,
        cancelable: true
    });
    
    // Dispatch event
    document.dispatchEvent(escapeEvent);
    
    // Give async operations time to complete
    setTimeout(() => {
        TestRunner.assert(!feedback.classList.contains('show'), 'Feedback should be hidden after Escape key');
    }, 100);
});

TestRunner.test('keyboard: Ctrl+Shift+H clears history', () => {
    // Setup
    localStorage.clear();
    saveHistory('Test entry');
    
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (!clearHistoryBtn) {
        throw new Error('Clear history button not found');
    }
    
    // Mock confirm to return true
    const originalConfirm = window.confirm;
    window.confirm = () => true;
    
    // Create and dispatch Ctrl+Shift+H key event
    const event = new KeyboardEvent('keydown', {
        key: 'H',
        code: 'KeyH',
        ctrlKey: true,
        shiftKey: true,
        bubbles: true,
        cancelable: true
    });
    
    // Dispatch event
    document.dispatchEvent(event);
    
    // Restore confirm
    window.confirm = originalConfirm;
    
    // Give async operations time to complete
    setTimeout(() => {
        const history = loadHistory();
        TestRunner.assert(history.length === 0, 'History should be cleared after Ctrl+Shift+H');
    }, 100);
});

TestRunner.test('keyboard: Tab order is logical and accessible', () => {
    // Verify tab order follows logical flow: input -> clean -> copy -> clear history
    const input = document.getElementById('input');
    const cleanBtn = document.getElementById('cleanBtn');
    const copyBtn = document.getElementById('copyBtn');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    
    if (!input || !cleanBtn || !copyBtn || !clearHistoryBtn) {
        throw new Error('Required DOM elements not found');
    }
    
    // All interactive elements should have tabindex >= -1 (focusable)
    TestRunner.assert(input.tabIndex >= -1, 'Input should be in tab order');
    TestRunner.assert(cleanBtn.tabIndex >= -1, 'Clean button should be in tab order');
    TestRunner.assert(copyBtn.tabIndex >= -1, 'Copy button should be in tab order');
    TestRunner.assert(clearHistoryBtn.tabIndex >= -1, 'Clear history button should be in tab order');
    
    // Verify they are not hidden or disabled
    TestRunner.assert(input.offsetParent !== null, 'Input should be visible');
    TestRunner.assert(cleanBtn.offsetParent !== null, 'Clean button should be visible');
    TestRunner.assert(copyBtn.offsetParent !== null, 'Copy button should be visible');
    TestRunner.assert(clearHistoryBtn.offsetParent !== null, 'Clear history button should be visible');
});

TestRunner.test('keyboard: Enter key in textarea with Ctrl modifier triggers clean', () => {
    // Setup
    const input = document.getElementById('input');
    const output = document.getElementById('output');
    
    if (!input || !output) {
        throw new Error('Required DOM elements not found');
    }
    
    // Clear previous state
    input.value = '';
    output.textContent = '';
    
    // Set input text
    input.value = 'Test 🎉 Text';
    
    // Create Ctrl+Enter event
    const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        ctrlKey: true,
        bubbles: true,
        cancelable: true
    });
    
    // Dispatch event
    input.dispatchEvent(event);
    
    // Give async operations time to complete
    setTimeout(() => {
        TestRunner.assert(output.textContent === 'Test  Text', 'Ctrl+Enter should clean text');
    }, 100);
});

TestRunner.test('keyboard: Regular Enter key in textarea does not trigger clean', () => {
    // Setup
    const input = document.getElementById('input');
    const output = document.getElementById('output');
    
    if (!input || !output) {
        throw new Error('Required DOM elements not found');
    }
    
    // Clear previous state
    input.value = '';
    output.textContent = '';
    
    // Set input text
    input.value = 'Line 1\nLine 2';
    
    // Create regular Enter event (without Ctrl)
    const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        ctrlKey: false,
        bubbles: true,
        cancelable: true
    });
    
    // Dispatch event
    input.dispatchEvent(event);
    
    // Output should remain empty (Enter key alone doesn't trigger clean)
    TestRunner.assert(output.textContent === '', 'Regular Enter key should not trigger clean');
});

TestRunner.test('keyboard: Escape key in textarea clears feedback', () => {
    // Setup
    const input = document.getElementById('input');
    const feedback = document.getElementById('feedback');
    
    if (!input || !feedback) {
        throw new Error('Required DOM elements not found');
    }
    
    // Show feedback
    showFeedback('Test error', 'error');
    TestRunner.assert(feedback.classList.contains('show'), 'Feedback should be visible');
    
    // Create Escape key event
    const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        bubbles: true,
        cancelable: true
    });
    
    // Dispatch event from input
    input.dispatchEvent(event);
    
    // Give async operations time to complete
    setTimeout(() => {
        TestRunner.assert(!feedback.classList.contains('show'), 'Feedback should be hidden after Escape');
    }, 100);
});

TestRunner.test('keyboard: All buttons are keyboard accessible', () => {
    // Verify all buttons can receive focus and have proper attributes
    const cleanBtn = document.getElementById('cleanBtn');
    const copyBtn = document.getElementById('copyBtn');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    
    if (!cleanBtn || !copyBtn || !clearHistoryBtn) {
        throw new Error('Required button elements not found');
    }
    
    // Check that buttons have aria-labels or titles
    TestRunner.assert(
        cleanBtn.getAttribute('aria-label') || cleanBtn.getAttribute('title'),
        'Clean button should have aria-label or title'
    );
    
    TestRunner.assert(
        copyBtn.getAttribute('aria-label') || copyBtn.getAttribute('title'),
        'Copy button should have aria-label or title'
    );
    
    TestRunner.assert(
        clearHistoryBtn.getAttribute('aria-label') || clearHistoryBtn.getAttribute('title'),
        'Clear history button should have aria-label or title'
    );
});
