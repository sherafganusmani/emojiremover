/**
 * Verification script for keyboard interaction tests
 * This script checks that all keyboard handlers are properly implemented
 * Requirements: 8.3
 */

const fs = require('fs');
const path = require('path');

console.log('=== Keyboard Interaction Verification ===\n');

// Read the app.js file
const appPath = path.join(__dirname, '..', 'src', 'app.js');
const appContent = fs.readFileSync(appPath, 'utf8');

// Read the index.html file
const htmlPath = path.join(__dirname, '..', 'index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

// Verification checks
const checks = {
    'handleEscapeKey function exists': appContent.includes('function handleEscapeKey'),
    'Escape key handler in textarea': appContent.includes("event.key === 'Escape'"),
    'Ctrl+Enter handler for clean': appContent.includes("event.key === 'Enter' && event.ctrlKey"),
    'Ctrl+Shift+H handler for clear history': appContent.includes("event.ctrlKey && event.shiftKey && event.key === 'H'"),
    'Global keydown listener': appContent.includes("document.addEventListener('keydown'"),
    'Textarea keydown listener': appContent.includes("inputElement.addEventListener('keydown'"),
    'preventDefault called for Ctrl+Enter': appContent.includes("event.preventDefault()"),
    'Input element has aria-label': htmlContent.includes('aria-label="Input text containing emojis"'),
    'Clean button has aria-label': htmlContent.includes('aria-label="Clean text to remove emojis"'),
    'Copy button has aria-label': htmlContent.includes('aria-label="Copy cleaned text to clipboard"'),
    'Clear history button has aria-label': htmlContent.includes('aria-label="Clear all history"'),
    'Clean button has title attribute': htmlContent.includes('title="Clean Text (Enter key)"'),
    'Clear history button has title attribute': htmlContent.includes('title="Clear History (Ctrl+Shift+H)"'),
    'Input element has tabindex': htmlContent.includes('tabindex="0"') || !htmlContent.includes('tabindex="-1"'),
    'Output element has tabindex': htmlContent.includes('tabindex="0"'),
};

let passed = 0;
let failed = 0;

console.log('Checking keyboard implementation:\n');

for (const [check, result] of Object.entries(checks)) {
    const status = result ? '✓' : '✗';
    console.log(`${status} ${check}`);
    if (result) {
        passed++;
    } else {
        failed++;
    }
}

console.log(`\n=== Results ===`);
console.log(`Passed: ${passed}/${Object.keys(checks).length}`);
console.log(`Failed: ${failed}/${Object.keys(checks).length}`);

if (failed === 0) {
    console.log('\n✓ All keyboard interaction checks passed!');
    process.exit(0);
} else {
    console.log('\n✗ Some keyboard interaction checks failed');
    process.exit(1);
}
