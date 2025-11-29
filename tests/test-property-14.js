/**
 * Property-Based Test for Property 14: Visual feedback consistency
 * **Feature: emoji-text-cleaner, Property 14: Visual feedback consistency**
 * 
 * For any user action (clean, copy, clear), the UI should display feedback 
 * within a reasonable timeframe.
 * 
 * **Validates: Requirements 8.5**
 */

/**
 * Test that showFeedback displays feedback within reasonable timeframe
 * Tests multiple feedback scenarios
 */
function testProperty14VisualFeedbackConsistency() {
    console.log('='.repeat(70));
    console.log('Property 14: Visual Feedback Consistency - Property-Based Test');
    console.log('='.repeat(70));
    console.log('');

    // Verify showFeedback function exists
    if (typeof showFeedback !== 'function') {
        console.error('✗ FAIL: showFeedback function not found');
        return {
            success: false,
            error: 'showFeedback function not found'
        };
    }

    // Verify feedback element exists
    const feedbackElement = document.getElementById('feedback');
    if (!feedbackElement) {
        console.error('✗ FAIL: feedback element not found in DOM');
        return {
            success: false,
            error: 'feedback element not found'
        };
    }

    console.log('✓ showFeedback function exists');
    console.log('✓ feedback element exists in DOM');
    console.log('');

    // Test scenarios for different user actions
    const testScenarios = [
        {
            name: 'Clean action - success feedback',
            message: 'Text cleaned successfully!',
            type: 'success',
            action: 'clean'
        },
        {
            name: 'Clean action - error feedback',
            message: 'Please enter some text to clean',
            type: 'error',
            action: 'clean'
        },
        {
            name: 'Copy action - success feedback',
            message: 'Copied to clipboard!',
            type: 'success',
            action: 'copy'
        },
        {
            name: 'Copy action - error feedback',
            message: 'Copy failed. Please select and copy manually.',
            type: 'error',
            action: 'copy'
        },
        {
            name: 'Clear action - success feedback',
            message: 'History cleared',
            type: 'success',
            action: 'clear'
        },
        {
            name: 'Storage error feedback',
            message: 'Text cleaned but history could not be saved',
            type: 'error',
            action: 'clean'
        }
    ];

    let passedTests = 0;
    let failedTests = 0;
    const failedExamples = [];

    // Run tests for each scenario
    testScenarios.forEach((scenario, index) => {
        console.log(`Test ${index + 1}: ${scenario.name}`);

        try {
            // Record initial state
            const initialClassName = feedbackElement.className;
            const initialText = feedbackElement.textContent;

            // Call showFeedback
            const startTime = performance.now();
            showFeedback(scenario.message, scenario.type);
            const endTime = performance.now();
            const displayTime = endTime - startTime;

            // Check 1: Message was set
            if (feedbackElement.textContent !== scenario.message) {
                console.log(`  ✗ FAIL: Message not set correctly`);
                console.log(`    Expected: "${scenario.message}"`);
                console.log(`    Got: "${feedbackElement.textContent}"`);
                failedTests++;
                failedExamples.push({
                    scenario: scenario.name,
                    error: 'Message not set correctly'
                });
                return;
            }

            // Check 2: CSS class includes 'show'
            if (!feedbackElement.classList.contains('show')) {
                console.log(`  ✗ FAIL: 'show' class not added to feedback element`);
                console.log(`    Classes: ${feedbackElement.className}`);
                failedTests++;
                failedExamples.push({
                    scenario: scenario.name,
                    error: "'show' class not added"
                });
                return;
            }

            // Check 3: CSS class includes type (success/error)
            if (!feedbackElement.classList.contains(scenario.type)) {
                console.log(`  ✗ FAIL: '${scenario.type}' class not added to feedback element`);
                console.log(`    Classes: ${feedbackElement.className}`);
                failedTests++;
                failedExamples.push({
                    scenario: scenario.name,
                    error: `'${scenario.type}' class not added`
                });
                return;
            }

            // Check 4: Display time is reasonable (should be instant, < 100ms)
            if (displayTime > 100) {
                console.log(`  ⚠ WARNING: Display time is ${displayTime.toFixed(2)}ms (expected < 100ms)`);
                // This is a warning, not a failure, as it depends on system performance
            }

            // Check 5: Element is visible (computed style check)
            const computedStyle = window.getComputedStyle(feedbackElement);
            const isVisible = computedStyle.display !== 'none' && computedStyle.visibility !== 'hidden';
            
            if (!isVisible) {
                console.log(`  ✗ FAIL: Feedback element is not visible`);
                console.log(`    Display: ${computedStyle.display}`);
                console.log(`    Visibility: ${computedStyle.visibility}`);
                failedTests++;
                failedExamples.push({
                    scenario: scenario.name,
                    error: 'Feedback element not visible'
                });
                return;
            }

            console.log(`  ✓ PASS: Feedback displayed correctly`);
            console.log(`    Message: "${scenario.message}"`);
            console.log(`    Type: ${scenario.type}`);
            console.log(`    Display time: ${displayTime.toFixed(2)}ms`);
            passedTests++;

        } catch (e) {
            console.log(`  ✗ FAIL: Exception thrown: ${e.message}`);
            failedTests++;
            failedExamples.push({
                scenario: scenario.name,
                error: e.message
            });
        }

        console.log('');
    });

    // Summary
    console.log('='.repeat(70));
    console.log('Test Summary');
    console.log('='.repeat(70));
    console.log(`Passed: ${passedTests}/${testScenarios.length}`);
    console.log(`Failed: ${failedTests}/${testScenarios.length}`);
    console.log('');

    if (failedTests > 0) {
        console.log('Failed scenarios:');
        failedExamples.forEach(example => {
            console.log(`  - ${example.scenario}: ${example.error}`);
        });
        console.log('');
    }

    const success = failedTests === 0;
    console.log(`Overall: ${success ? '✓ PASS' : '✗ FAIL'}`);
    console.log('');

    return {
        success: success,
        passed: passedTests,
        failed: failedTests,
        total: testScenarios.length,
        failedExamples: failedExamples
    };
}

/**
 * Test that feedback auto-hides after timeout
 * This is a critical part of visual feedback consistency
 */
function testProperty14FeedbackAutoHide() {
    console.log('='.repeat(70));
    console.log('Property 14: Visual Feedback Auto-Hide Test');
    console.log('='.repeat(70));
    console.log('');

    const feedbackElement = document.getElementById('feedback');
    if (!feedbackElement) {
        console.error('✗ FAIL: feedback element not found');
        return {
            success: false,
            error: 'feedback element not found'
        };
    }

    console.log('Testing feedback auto-hide behavior...');
    console.log('');

    return new Promise((resolve) => {
        try {
            // Show feedback
            showFeedback('Test message', 'success');

            // Verify it's visible
            if (!feedbackElement.classList.contains('show')) {
                console.log('✗ FAIL: Feedback not shown initially');
                resolve({
                    success: false,
                    error: 'Feedback not shown initially'
                });
                return;
            }

            console.log('✓ Feedback shown');

            // Wait for auto-hide (showFeedback uses 3000ms timeout)
            // We'll check at 3100ms to ensure it's hidden
            setTimeout(() => {
                if (feedbackElement.classList.contains('show')) {
                    console.log('✗ FAIL: Feedback did not auto-hide after 3 seconds');
                    resolve({
                        success: false,
                        error: 'Feedback did not auto-hide'
                    });
                } else {
                    console.log('✓ Feedback auto-hid after 3 seconds');
                    console.log('');
                    console.log('='.repeat(70));
                    console.log('✓ PASS: Feedback auto-hide works correctly');
                    console.log('='.repeat(70));
                    console.log('');
                    resolve({
                        success: true,
                        message: 'Feedback auto-hide works correctly'
                    });
                }
            }, 3100);

        } catch (e) {
            console.log(`✗ FAIL: Exception thrown: ${e.message}`);
            resolve({
                success: false,
                error: e.message
            });
        }
    });
}

/**
 * Run all Property 14 tests
 */
async function runProperty14Tests() {
    console.log('');
    console.log('╔' + '═'.repeat(68) + '╗');
    console.log('║' + ' '.repeat(15) + 'PROPERTY 14: VISUAL FEEDBACK CONSISTENCY' + ' '.repeat(13) + '║');
    console.log('╚' + '═'.repeat(68) + '╝');
    console.log('');

    // Run synchronous test
    const syncResult = testProperty14VisualFeedbackConsistency();

    // Run async test
    const asyncResult = await testProperty14FeedbackAutoHide();

    // Overall result
    const overallSuccess = syncResult.success && asyncResult.success;

    console.log('');
    console.log('╔' + '═'.repeat(68) + '╗');
    console.log('║' + ' '.repeat(20) + 'OVERALL RESULT' + ' '.repeat(34) + '║');
    console.log('╚' + '═'.repeat(68) + '╝');
    console.log('');
    console.log(`Synchronous tests: ${syncResult.success ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`Async tests: ${asyncResult.success ? '✓ PASS' : '✗ FAIL'}`);
    console.log('');
    console.log(`Overall: ${overallSuccess ? '✓ PASS' : '✗ FAIL'}`);
    console.log('');

    return {
        success: overallSuccess,
        syncResult: syncResult,
        asyncResult: asyncResult
    };
}

// Run tests when script loads
if (typeof document !== 'undefined' && document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runProperty14Tests);
} else if (typeof document !== 'undefined') {
    // DOM already loaded
    runProperty14Tests();
}

// Export for use in other test runners
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        testProperty14VisualFeedbackConsistency,
        testProperty14FeedbackAutoHide,
        runProperty14Tests
    };
}
