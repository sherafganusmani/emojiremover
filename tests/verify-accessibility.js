const fs = require('fs');
const path = require('path');

// Read the HTML file
const htmlPath = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

// Check for ARIA labels
const checks = {
  'feedback has aria-live': html.includes('aria-live="assertive"'),
  'feedback has aria-atomic': html.includes('aria-atomic="true"'),
  'input has aria-label': html.includes('aria-label="Input text containing emojis"'),
  'input has aria-describedby': html.includes('aria-describedby="input-help"'),
  'cleanBtn has aria-label': html.includes('aria-label="Clean text to remove emojis"'),
  'copyBtn has aria-label': html.includes('aria-label="Copy cleaned text to clipboard"'),
  'output has aria-label': html.includes('aria-label="Cleaned text output"'),
  'output has aria-live': html.includes('aria-live="polite"'),
  'output has aria-atomic': html.includes('aria-atomic="true"'),
  'output has tabindex': html.includes('tabindex="0"'),
  'clearHistoryBtn has aria-label': html.includes('aria-label="Clear all history"'),
  'historyList has aria-label': html.includes('aria-label="History of cleaned texts"'),
  'historyList has aria-describedby': html.includes('aria-describedby="history-heading"'),
  'input-help text exists': html.includes('Press Enter to clean'),
  'cleanBtn has title': html.includes('title="Clean Text (Enter key)"'),
  'clearHistoryBtn has title': html.includes('title="Clear History (Ctrl+Shift+H)"')
};

console.log('\n=== ARIA Labels and Accessibility Attributes ===');
let allPassed = true;
for (const [check, result] of Object.entries(checks)) {
  const status = result ? '✓' : '✗';
  console.log(`${status} ${check}`);
  if (!result) allPassed = false;
}

console.log('\n=== Result ===');
console.log(allPassed ? 'All accessibility checks passed!' : 'Some checks failed');

// Check for keyboard event handlers in app.js
const appPath = path.join(__dirname, '..', 'src', 'app.js');
const app = fs.readFileSync(appPath, 'utf8');

const keyboardChecks = {
  'handleEscapeKey function exists': app.includes('function handleEscapeKey'),
  'Escape key handler in textarea': app.includes("event.key === 'Escape'"),
  'Ctrl+Enter handler': app.includes("event.key === 'Enter' && event.ctrlKey"),
  'Ctrl+Shift+H handler': app.includes("event.ctrlKey && event.shiftKey && event.key === 'H'"),
  'Global keydown listener': app.includes("document.addEventListener('keydown'")
};

console.log('\n=== Keyboard Navigation ===');
let keyboardPassed = true;
for (const [check, result] of Object.entries(keyboardChecks)) {
  const status = result ? '✓' : '✗';
  console.log(`${status} ${check}`);
  if (!result) keyboardPassed = false;
}

console.log('\n=== Overall Result ===');
if (allPassed && keyboardPassed) {
  console.log('✓ All accessibility features implemented correctly!');
  process.exit(0);
} else {
  console.log('✗ Some accessibility features are missing');
  process.exit(1);
}
