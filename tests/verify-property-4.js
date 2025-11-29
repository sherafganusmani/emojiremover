// Manual verification of Property 4: Identity property for emoji-free text
// This script verifies the property without requiring Node.js or a browser

// Copy the functions from app.js
function validateInput(text) {
    if (text === null || text === undefined) {
        return false;
    }
    return typeof text === 'string';
}

function cleanText(text) {
    if (!validateInput(text)) {
        return '';
    }

    // Unicode emoji ranges to remove
    let cleaned = text
        .replace(/[\u1F600-\u1F64F]/g, '')  // Emoticons
        .replace(/[\u1F300-\u1F5FF]/g, '')  // Miscellaneous Symbols and Pictographs
        .replace(/[\u1F680-\u1F6FF]/g, '')  // Transport and Map Symbols
        .replace(/[\u1F900-\u1F9FF]/g, '')  // Supplemental Symbols and Pictographs
        .replace(/[\u1F1E0-\u1F1FF]/g, '')  // Flags (Regional Indicator Symbols)
        .replace(/[\u2600-\u26FF]/g, '')    // Miscellaneous Symbols
        .replace(/[\u2700-\u27BF]/g, '')    // Dingbats
        .replace(/[\uFE0F]/g, '')           // Emoji variation selector
        .replace(/[\u200D]/g, '')           // Zero-width joiner
        .replace(/[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇]/g, ''); // Emojified characters

    return cleaned;
}

// Generator for emoji-free text
function generateEmojiFreText() {
    const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~';
    const length = Math.floor(Math.random() * 100) + 1;
    let result = '';
    for (let i = 0; i < length; i++) {
        result += safeChars.charAt(Math.floor(Math.random() * safeChars.length));
    }
    return result;
}

// Run Property 4 test
console.log('Testing Property 4: Identity property for emoji-free text');
console.log('For any text containing no emojis or emojified characters,');
console.log('cleaning should return the input unchanged.\n');

const iterations = 100;
let passed = 0;
let failed = 0;
let failureDetails = null;

for (let i = 0; i < iterations; i++) {
    const input = generateEmojiFreText();
    const output = cleanText(input);
    
    if (output === input) {
        passed++;
    } else {
        failed++;
        if (!failureDetails) {
            failureDetails = {
                iteration: i,
                input: input,
                output: output,
                inputLength: input.length,
                outputLength: output.length
            };
        }
    }
}

console.log(`Results: ${passed} passed, ${failed} failed out of ${iterations} iterations`);

if (failed > 0) {
    console.log('\nFirst failure details:');
    console.log('Iteration:', failureDetails.iteration);
    console.log('Input:', JSON.stringify(failureDetails.input));
    console.log('Output:', JSON.stringify(failureDetails.output));
    console.log('Input length:', failureDetails.inputLength);
    console.log('Output length:', failureDetails.outputLength);
    console.log('\nProperty test FAILED');
    process.exit(1);
} else {
    console.log('\nProperty test PASSED');
    process.exit(0);
}
