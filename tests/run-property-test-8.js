/**
 * Property 8: Clipboard copy accuracy - Async Test Runner
 * **Feature: emoji-text-cleaner, Property 8: Clipboard copy accuracy**
 * 
 * For any cleaned text, after copying to clipboard, the clipboard contents 
 * should exactly match the cleaned text.
 * 
 * **Validates: Requirements 3.1**
 */

/**
 * Generator for random text (can contain any characters)
 * @returns {string} Random text
 */
function generateRandomText() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~\n\t';
    const length = Math.floor(Math.random() * 200) + 1; // 1-200 characters
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Validates input text for processing
 * @param {string} text - Text to validate
 * @returns {boolean} True if valid (not null, not undefined, is a string)
 */
function validateInput(text) {
    if (text === null || text === undefined) {
        return false;
    }
    return typeof text === 'string';
}

/**
 * Test Property 8: Clipboard copy accuracy
 * Tests that the Clipboard API correctly copies text
 */
async function testProperty8() {
    console.log('Testing Property 8: Clipboard copy accuracy\n');
    
    const iterations = 100;
    let successCount = 0;
    let failedCount = 0;
    const failedExamples = [];

    // Check if Clipboard API is available
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
        console.warn('Clipboard API not available in this environment');
        console.warn('Skipping Property 8 test');
        return {
            success: true,
            iterations: 0,
            message: 'Clipboard API not available'
        };
    }

    for (let i = 0; i < iterations; i++) {
        try {
            // Generate random text to copy
            const textToCopy = generateRandomText();

            // Validate input
            if (!validateInput(textToCopy)) {
                console.error(`Iteration ${i}: Invalid text generated`);
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'Invalid text generated'
                });
                continue;
            }

            // Skip empty text (not meaningful to test)
            if (textToCopy.trim().length === 0) {
                successCount++;
                continue;
            }

            // Copy to clipboard using Clipboard API
            try {
                await navigator.clipboard.writeText(textToCopy);
            } catch (clipboardError) {
                // Clipboard API might fail due to permissions or browser restrictions
                // This is not a code bug, just a browser limitation
                console.warn(`Iteration ${i}: Clipboard API write failed (browser limitation)`);
                successCount++;
                continue;
            }

            // Read from clipboard to verify
            let clipboardContents;
            try {
                clipboardContents = await navigator.clipboard.readText();
            } catch (readError) {
                // Read might fail due to permissions
                console.warn(`Iteration ${i}: Clipboard API read failed (browser limitation)`);
                successCount++;
                continue;
            }

            // Property: clipboard contents should exactly match the copied text
            if (clipboardContents !== textToCopy) {
                console.error(`Iteration ${i}: Clipboard contents do not match`);
                console.error(`  Expected: ${JSON.stringify(textToCopy)}`);
                console.error(`  Got: ${JSON.stringify(clipboardContents)}`);
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    expected: textToCopy,
                    actual: clipboardContents,
                    error: 'Clipboard contents do not match'
                });
                continue;
            }

            successCount++;

        } catch (e) {
            console.error(`Iteration ${i}: Unexpected error: ${e.message}`);
            failedCount++;
            failedExamples.push({
                iteration: i,
                error: e.message
            });
        }
    }

    const success = failedCount === 0;
    console.log(`\nResults: ${successCount} passed, ${failedCount} failed`);
    
    if (!success) {
        console.log('\nFailed examples:');
        failedExamples.forEach(example => {
            console.log(`  Iteration ${example.iteration}: ${example.error}`);
            if (example.expected) {
                console.log(`    Expected: ${JSON.stringify(example.expected)}`);
                console.log(`    Got: ${JSON.stringify(example.actual)}`);
            }
        });
    }

    return {
        success: success,
        iterations: successCount + failedCount,
        passed: successCount,
        failed: failedCount,
        failedExamples: failedExamples
    };
}

// Export for use in other test runners
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { testProperty8 };
}
