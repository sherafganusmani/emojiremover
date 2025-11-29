const fs = require('fs');
const appCode = fs.readFileSync('src/app.js', 'utf8').replace(/document\.addEventListener[\s\S]*?\}\);/, '');
eval(appCode);

const safeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:\'"()-[]{}@#$%^&*+=/<>\\|`~';
let result = '';
for (let i = 0; i < 50; i++) {
    result += safeChars.charAt(Math.floor(Math.random() * safeChars.length));
}
console.log('Generated text:', result);
console.log('Has emoji:', detectEmoji(result));
console.log('Cleaned:', cleanText(result));

// Test with simple ASCII
const simpleText = 'Hello World 123';
console.log('\nSimple text:', simpleText);
console.log('Has emoji:', detectEmoji(simpleText));
console.log('Cleaned:', cleanText(simpleText));
