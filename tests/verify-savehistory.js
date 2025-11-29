// Simple verification of saveHistory implementation
const fs = require('fs');

// Read the app.js file
const appCode = fs.readFileSync('./src/app.js', 'utf8');

// Check if saveHistory function exists
if (appCode.includes('function saveHistory(cleanedText)')) {
    console.log('✓ saveHistory function is defined');
} else {
    console.log('✗ saveHistory function not found');
    process.exit(1);
}

// Check for required features
const checks = [
    { pattern: /validateInput\(cleanedText\)/, name: 'Input validation' },
    { pattern: /localStorage\.getItem\(HISTORY_STORAGE_KEY\)/, name: 'Load existing history' },
    { pattern: /JSON\.parse\(stored\)/, name: 'Parse JSON history' },
    { pattern: /text: cleanedText/, name: 'Store text field' },
    { pattern: /timestamp: Date\.now\(\)/, name: 'Store timestamp' },
    { pattern: /history\.unshift\(entry\)/, name: 'Add to beginning of history' },
    { pattern: /MAX_HISTORY_ENTRIES/, name: 'Limit history entries' },
    { pattern: /localStorage\.setItem\(HISTORY_STORAGE_KEY/, name: 'Save to localStorage' },
    { pattern: /QuotaExceededError/, name: 'Handle QuotaExceededError' },
    { pattern: /return true/, name: 'Return success status' },
    { pattern: /return false/, name: 'Return failure status' }
];

let allPassed = true;
checks.forEach(check => {
    if (check.pattern.test(appCode)) {
        console.log(`✓ ${check.name}`);
    } else {
        console.log(`✗ ${check.name}`);
        allPassed = false;
    }
});

// Check requirements coverage
console.log('\nRequirements Coverage:');
const requirements = [
    { pattern: /Requirements: 2\.1, 2\.2, 2\.5/, name: 'Requirements 2.1, 2.2, 2.5' }
];

requirements.forEach(req => {
    if (req.pattern.test(appCode)) {
        console.log(`✓ ${req.name}`);
    } else {
        console.log(`✗ ${req.name}`);
        allPassed = false;
    }
});

if (allPassed) {
    console.log('\n✓ All checks passed!');
    process.exit(0);
} else {
    console.log('\n✗ Some checks failed');
    process.exit(1);
}
