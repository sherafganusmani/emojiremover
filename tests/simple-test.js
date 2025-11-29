const fs = require('fs');
const appCode = fs.readFileSync('src/app.js', 'utf8').replace(/document\.addEventListener[\s\S]*?\}\);/, '');
eval(appCode);

// Test 1: Simple text
const text1 = 'Hello World';
const cleaned1 = cleanText(text1);
console.log('Test 1:');
console.log('Input:', text1);
console.log('Output:', cleaned1);
console.log('Match:', text1 === cleaned1);
console.log('');

// Test 2: Text with numbers
const text2 = 'Test 123';
const cleaned2 = cleanText(text2);
console.log('Test 2:');
console.log('Input:', text2);
console.log('Output:', cleaned2);
console.log('Match:', text2 === cleaned2);
console.log('');

// Test 3: Text with punctuation
const text3 = 'Hello, World!';
const cleaned3 = cleanText(text3);
console.log('Test 3:');
console.log('Input:', text3);
console.log('Output:', cleaned3);
console.log('Match:', text3 === cleaned3);
