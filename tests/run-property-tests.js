// Node.js test runner for property-based tests
// This allows running tests without a browser

// Load the core functions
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

// Read and execute app.js, wrapping document-dependent code
const appCode = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
// Remove the DOMContentLoaded listener for Node.js environment
const nodeCompatibleCode = appCode.replace(
    /document\.addEventListener\('DOMContentLoaded'[\s\S]*?\}\);/,
    ''
);
eval(nodeCompatibleCode);

// Property Test Runner
const PropertyTestRunner = {
    tests: [],
    passed: 0,
    failed: 0,
    failedExamples: [],

    test(name, property, options = {}) {
        this.tests.push({ name, property, options });
    },

    run() {
        console.log('Running Property-Based Tests...\n');
        this.tests.forEach(test => {
            try {
                const result = test.property();
                if (result.success) {
                    this.passed++;
                    console.log(`✓ ${test.name}`);
                    console.log(`  Ran ${result.iterations} iterations`);
                    if (result.skipped) {
                        console.log(`  Skipped ${result.skipped} iterations`);
                    }
                } else {
                    this.failed++;
                    this.failedExamples.push({
                        name: test.name,
                        counterexample: result.counterexample,
                        error: result.error
                    });
                    console.error(`✗ ${test.name}`);
                    console.error(`  Counterexample: ${JSON.stringify(result.counterexample)}`);
                    console.error(`  Error: ${result.error}\n`);
                }
            } catch (error) {
                this.failed++;
                this.failedExamples.push({
                    name: test.name,
                    error: error.message
                });
                console.error(`✗ ${test.name}`);
                console.error(`  ${error.message}\n`);
            }
        });

        console.log(`\n${this.passed} passed, ${this.failed} failed`);
        return this.failed === 0;
    }
};

/**
 * Generator for text without emojis or emojified characters
 * Uses only ASCII characters that are guaranteed to not be emojis
 */
function generateEmojiFreText() {
    // Only use basic ASCII letters, numbers, and common punctuation
    // Avoid any Unicode characters that might be emojified
    const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~';
    const length = Math.floor(Math.random() * 100) + 1;
    let result = '';
    for (let i = 0; i < length; i++) {
        result += safeChars.charAt(Math.floor(Math.random() * safeChars.length));
    }
    return result;
}

/**
 * Generator for random text (can contain any characters)
 */
function generateRandomText() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~\n\t';
    const length = Math.floor(Math.random() * 200) + 1;
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Property 4: Identity property for emoji-free text
 * **Feature: emoji-text-cleaner, Property 4: Identity property for emoji-free text**
 * 
 * For any text containing no emojis or emojified characters, 
 * cleaning should return the input unchanged.
 * 
 * **Validates: Requirements 6.3**
 */
PropertyTestRunner.test(
    'Property 4: Identity property for emoji-free text',
    function() {
        const iterations = 100;
        let successCount = 0;
        let counterexample = null;
        let error = null;

        for (let i = 0; i < iterations; i++) {
            try {
                // Generate emoji-free text using only ASCII characters
                // that are guaranteed to not match any emoji patterns
                const input = generateEmojiFreText();

                const output = cleanText(input);

                // Property: output should equal input for emoji-free text
                if (output !== input) {
                    counterexample = {
                        input: input,
                        output: output,
                        iteration: i
                    };
                    error = `Expected output to equal input, but got different result`;
                    return {
                        success: false,
                        counterexample: counterexample,
                        error: error,
                        iterations: successCount
                    };
                }

                successCount++;
            } catch (e) {
                counterexample = { iteration: i };
                error = e.message;
                return {
                    success: false,
                    counterexample: counterexample,
                    error: error,
                    iterations: successCount
                };
            }
        }

        return {
            success: true,
            iterations: successCount
        };
    }
);

/**
 * Property 5: History persistence round-trip
 * **Feature: emoji-text-cleaner, Property 5: History persistence round-trip**
 * 
 * For any cleaned text saved to history, loading the history should retrieve 
 * an entry containing that exact text.
 * 
 * **Validates: Requirements 2.3**
 */
PropertyTestRunner.test(
    'Property 5: History persistence round-trip',
    function() {
        const iterations = 100;
        let successCount = 0;
        let counterexample = null;
        let error = null;

        for (let i = 0; i < iterations; i++) {
            try {
                // Clear localStorage before each iteration
                if (typeof localStorage !== 'undefined') {
                    localStorage.clear();
                }

                // Generate random text to save
                const textToSave = generateRandomText();

                // Save to history
                const saveResult = saveHistory(textToSave);
                
                if (!saveResult) {
                    // Skip this iteration if save failed (e.g., localStorage unavailable)
                    continue;
                }

                // Load history
                const loadedHistory = loadHistory();

                // Property: loaded history should contain the saved text
                if (!Array.isArray(loadedHistory) || loadedHistory.length === 0) {
                    counterexample = {
                        textToSave: textToSave,
                        loadedHistory: loadedHistory,
                        iteration: i
                    };
                    error = `Expected history to contain saved text, but got empty or invalid history`;
                    return {
                        success: false,
                        counterexample: counterexample,
                        error: error,
                        iterations: successCount
                    };
                }

                // Check if the first entry (most recent) matches the saved text
                const firstEntry = loadedHistory[0];
                if (firstEntry.text !== textToSave) {
                    counterexample = {
                        textToSave: textToSave,
                        retrievedText: firstEntry.text,
                        iteration: i
                    };
                    error = `Expected retrieved text to match saved text`;
                    return {
                        success: false,
                        counterexample: counterexample,
                        error: error,
                        iterations: successCount
                    };
                }

                // Check that timestamp is a valid number
                if (typeof firstEntry.timestamp !== 'number' || firstEntry.timestamp <= 0) {
                    counterexample = {
                        textToSave: textToSave,
                        timestamp: firstEntry.timestamp,
                        iteration: i
                    };
                    error = `Expected valid timestamp, but got: ${firstEntry.timestamp}`;
                    return {
                        success: false,
                        counterexample: counterexample,
                        error: error,
                        iterations: successCount
                    };
                }

                successCount++;
            } catch (e) {
                counterexample = { iteration: i };
                error = e.message;
                return {
                    success: false,
                    counterexample: counterexample,
                    error: error,
                    iterations: successCount
                };
            }
        }

        return {
            success: true,
            iterations: successCount
        };
    }
);

// Run the tests
PropertyTestRunner.run();
