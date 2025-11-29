/**
 * Verification script for Property 14: Visual feedback consistency
 * **Feature: emoji-text-cleaner, Property 14: Visual feedback consistency**
 * 
 * For any user action (clean, copy, clear), the UI should display feedback 
 * within a reasonable timeframe.
 * 
 * **Validates: Requirements 8.5**
 */

/**
 * Generator for random user action types
 * @returns {string} Random action type
 */
function generateRandomAction() {
    const actions = ['clean', 'copy', 'clear'];
    return actions[Math.floor(Math.random() * actions.length)];
}

/**
 * Generator for random feedback messages
 * @returns {object} Random feedback message and type
 */
function generateRandomFeedback() {
    const feedbackOptions = [
        { message: 'Text cleaned successfully!', type: 'success', action: 'clean' },
        { message: 'Please enter some text to clean', type: 'error', action: 'clean' },
        { message: 'Copied to clipboard!', type: 'success', action: 'copy' },
        { message: 'Copy failed. Please select and copy manually.', type: 'error', action: 'copy' },
        { message: 'History cleared', type: 'success', action: 'clear' },
        { message: 'Text cleaned but history could not be saved', type: 'error', action: 'clean' },
        { message: 'History unavailable in this browser mode', type: 'error', action: 'clean' }
    ];
    return feedbackOptions[Math.floor(Math.random() * feedbackOptions.length)];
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
 * Property-based test for Property 14: Visual feedback consistency
 * Tests that feedback is displayed for various user actions
 */
function verifyProperty14VisualFeedback() {
    console.log('Verifying Property 14: Visual feedback consistency\n');
    
    const iterations = 100;
    let successCount = 0;
    let failedCount = 0;
    const failedExamples = [];

    for (let i = 0; i < iterations; i++) {
        try {
            // Generate random feedback scenario
            const feedback = generateRandomFeedback();

            // Validate feedback object
            if (!validateInput(feedback.message) || !validateInput(feedback.type)) {
                console.error(`Iteration ${i}: Invalid feedback generated`);
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'Invalid feedback generated'
                });
                continue;
            }

            // Property 1: showFeedback function should exist and be callable
            if (typeof showFeedback !== 'function') {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'showFeedback function not found'
                });
                continue;
            }

            // Property 2: showFeedback should accept message and type parameters
            try {
                showFeedback(feedback.message, feedback.type);
            } catch (e) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: `showFeedback threw error: ${e.message}`
                });
                continue;
            }

            // Property 3: Feedback element should exist
            const feedbackElement = document.getElementById('feedback');
            if (!feedbackElement) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'Feedback element not found'
                });
                continue;
            }

            // Property 4: Feedback message should be set
            if (feedbackElement.textContent !== feedback.message) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: `Message not set correctly: expected "${feedback.message}", got "${feedbackElement.textContent}"`
                });
                continue;
            }

            // Property 5: Feedback should have 'show' class
            if (!feedbackElement.classList.contains('show')) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: 'Feedback element missing "show" class'
                });
                continue;
            }

            // Property 6: Feedback should have type class (success or error)
            if (!feedbackElement.classList.contains(feedback.type)) {
                failedCount++;
                failedExamples.push({
                    iteration: i,
                    error: `Feedback element missing "${feedback.type}" class`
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
        failedExamples.slice(0, 5).forEach(example => {
            console.log(`  Iteration ${example.iteration}: ${example.error}`);
        });
        if (failedExamples.length > 5) {
            console.log(`  ... and ${failedExamples.length - 5} more`);
        }
    }

    return {
        success: success,
        iterations: successCount + failedCount,
        passed: successCount,
        failed: failedCount,
        failedExamples: failedExamples
    };
}

/**
 * Test that showFeedback function exists and is callable
 */
function verifyProperty14FunctionExists() {
    console.log('Verifying Property 14: showFeedback function exists\n');

    // Check if showFeedback function exists
    if (typeof showFeedback !== 'function') {
        console.error('✗ showFeedback function not found');
        return {
            success: false,
            error: 'showFeedback function not found'
        };
    }

    console.log('✓ showFeedback function exists');

    // Check if feedback element exists
    const feedbackElement = document.getElementById('feedback');
    if (!feedbackElement) {
        console.error('✗ Feedback element not found in DOM');
        return {
            success: false,
            error: 'Feedback element not found'
        };
    }

    console.log('✓ Feedback element exists in DOM');

    // Test that it accepts valid input without throwing
    try {
        const testMessage = 'Test message';
        const testType = 'success';
        
        showFeedback(testMessage, testType);
        console.log('✓ showFeedback is callable with valid parameters');

        // Verify message was set
        if (feedbackElement.textContent === testMessage) {
            console.log('✓ Feedback message was set correctly');
        } else {
            console.error(`✗ Feedback message not set: expected "${testMessage}", got "${feedbackElement.textContent}"`);
            return {
                success: false,
                error: 'Feedback message not set correctly'
            };
        }

        // Verify show class was added
        if (feedbackElement.classList.contains('show')) {
            console.log('✓ Feedback "show" class was added');
        } else {
            console.error('✗ Feedback "show" class not added');
            return {
                success: false,
                error: 'Feedback "show" class not added'
            };
        }

        // Verify type class was added
        if (feedbackElement.classList.contains(testType)) {
            console.log('✓ Feedback type class was added');
        } else {
            console.error(`✗ Feedback type class "${testType}" not added`);
            return {
                success: false,
                error: `Feedback type class "${testType}" not added`
            };
        }

        return {
            success: true,
            message: 'showFeedback function exists and works correctly'
        };
    } catch (e) {
        console.error(`✗ Error testing showFeedback: ${e.message}`);
        return {
            success: false,
            error: e.message
        };
    }
}

// Run verification when script loads
console.log('='.repeat(60));
console.log('Property 14: Visual Feedback Consistency Verification');
console.log('='.repeat(60));
console.log('');

// First verify the function exists
const functionCheck = verifyProperty14FunctionExists();
console.log('');

// Then run the property-based test
const propertyTest = verifyProperty14VisualFeedback();
console.log('');

// Summary
console.log('='.repeat(60));
console.log('Summary');
console.log('='.repeat(60));
console.log(`Function exists: ${functionCheck.success ? '✓ PASS' : '✗ FAIL'}`);
console.log(`Property test: ${propertyTest.success ? '✓ PASS' : '✗ FAIL'}`);
console.log(`Overall: ${functionCheck.success && propertyTest.success ? '✓ PASS' : '✗ FAIL'}`);
console.log('');

// Export for use in other test runners
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        verifyProperty14VisualFeedback,
        verifyProperty14FunctionExists
    };
}
