# Emoji Text Cleaner

A privacy-focused, browser-based web application that removes emojis and emoji-like characters from text. Process your text entirely in your browser with zero data transmission, no tracking, and no cookies.

## Features

- **100% Private**: All processing happens in your browser. No data is sent to any server.
- **Works Offline**: After loading the page, the application works completely offline.
- **No Tracking**: No analytics, cookies, or user identification data collection.
- **Persistent History**: Your cleaned text history is stored locally in your browser using localStorage.
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices.
- **Accessible**: Full keyboard navigation and screen reader support.
- **Fast**: Instant emoji removal with no delays or processing time.

## How to Run Locally

### Option 1: Direct File Opening
1. Clone or download this repository
2. Open `index.html` directly in your web browser
3. Start cleaning text immediately

### Option 2: Local Web Server (Recommended)
For better security and to test offline functionality:

```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (with http-server)
npx http-server

# Using Ruby
ruby -run -ehttpd . -p8000
```

Then open `http://localhost:8000` in your browser.

## Usage

1. **Enter Text**: Paste or type text containing emojis into the input field
2. **Clean**: Click the "Clean Text" button or press Ctrl+Enter
3. **Copy**: Click the "Copy" button to copy cleaned text to your clipboard
4. **View History**: Your cleaned texts are automatically saved and displayed below
5. **Clear History**: Click "Clear" to remove all history entries

### Keyboard Shortcuts

- **Ctrl+Enter**: Clean the text (when focused on input field)
- **Escape**: Close feedback messages
- **Ctrl+Shift+H**: Clear all history
- **Tab**: Navigate between elements

## Privacy Guarantee

This application is designed with privacy as the core principle:

- **No Network Requests**: The application does not make any HTTP requests or connect to external servers
- **No Cookies**: No cookies are created or used
- **No Analytics**: No tracking code or analytics libraries are included
- **No User Data**: Only cleaned text and timestamps are stored locally
- **localStorage Only**: All data is stored in your browser's localStorage, which is isolated per origin
- **Open Source**: You can inspect the source code to verify these claims

The application includes security measures to prevent any external communication:
- Content Security Policy (CSP) headers restrict script execution
- Network request monitoring blocks any fetch or XMLHttpRequest attempts
- Cookie protection prevents any cookie creation

## How Emoji Cleaning Works

### Unicode Emoji Ranges

The application removes emojis by detecting and filtering Unicode character ranges:

- **Emoticons** (U+1F600–U+1F64F): 😀 😃 😄 😁 😆 😅 🤣 😂 etc.
- **Miscellaneous Symbols and Pictographs** (U+1F300–U+1F5FF): 🌀 🌁 🌂 🌃 🌄 🌅 🌆 🌇 etc.
- **Transport and Map Symbols** (U+1F680–U+1F6FF): 🚀 🚁 🚂 🚃 🚄 🚅 🚆 🚇 etc.
- **Supplemental Symbols and Pictographs** (U+1F900–U+1F9FF): 🤐 🤑 🤒 🤓 🤔 🤕 🤖 🤗 etc.
- **Flags** (U+1F1E0–U+1F1FF): 🇺🇸 🇬🇧 🇯🇵 🇫🇷 🇩🇪 🇮🇳 🇧🇷 🇨🇦 etc.
- **Miscellaneous Symbols** (U+2600–U+26FF): ☀ ☁ ☂ ☃ ☄ ★ ☆ ☇ etc.
- **Dingbats** (U+2700–U+27BF): ✀ ✁ ✂ ✃ ✄ ✅ ✆ ✇ etc.

### Emojified Characters

The application also removes common symbol characters that serve emoji-like purposes:

- Checkmarks: ✓ ✔ ✅
- Arrows: → ← ↑ ↓ ➡ ⬅ ⬆ ⬇
- Symbols: ⛔ ⚠ ❌ ⭐ ❤ ♥
- Geometric shapes: ● ○ ■ □ ◆ ◇

### Emoji Modifiers

The application also removes:

- **Emoji Variation Selectors** (U+FE0F): Used to force emoji presentation of characters
- **Zero-Width Joiners** (U+200D): Used to combine emojis into sequences

### Algorithm

The cleaning process:

1. Takes the input text as a string
2. Applies regex patterns to remove all Unicode emoji ranges
3. Removes emojified character symbols
4. Removes emoji modifiers and joiners
5. Returns the cleaned text with all non-emoji characters preserved in original order

### Example

**Input:**
```
Hello 👋 World! 🌍 This is awesome ✨ and cool 😎
```

**Output:**
```
Hello  World!  This is awesome  and cool 
```

## How to Modify Emoji Filtering

To customize which characters are removed, edit the `cleanText()` function in `src/app.js`:

### Adding Unicode Ranges

To add a new Unicode emoji range, add a `.replace()` call in the `cleanText()` function:

```javascript
function cleanText(text) {
    let cleaned = text
        // ... existing ranges ...
        .replace(/[\uXXXX-\uXXXX]/g, '')  // Your new range
        // ... more ranges ...
    return cleaned;
}
```

Replace `\uXXXX-\uXXXX` with the Unicode range you want to remove.

### Adding Emojified Characters

To add specific characters to remove, add them to the emojified characters regex:

```javascript
.replace(/[✓✔✅❌⭐❤♥→←↑↓➡⬅⬆⬇⛔⚠●○■□◆◇YOUR_CHARS_HERE]/g, '')
```

### Detecting Emojis

The `detectEmoji()` function uses the same patterns. Update it if you modify the cleaning patterns:

```javascript
function detectEmoji(text) {
    const emojiRanges = [
        /[\u1F600-\u1F64F]/g,  // Your ranges
        // ... more ranges ...
    ];
    // ... rest of function ...
}
```

## Browser Compatibility

The application works on all modern browsers that support:

- **ES6 JavaScript**: Arrow functions, template literals, const/let
- **localStorage API**: For history persistence
- **Clipboard API**: For copy-to-clipboard functionality (with fallback to execCommand)
- **CSS Grid/Flexbox**: For responsive layout

### Supported Browsers

- **Chrome/Chromium**: 60+
- **Firefox**: 55+
- **Safari**: 11+
- **Edge**: 79+
- **Opera**: 47+
- **Mobile Safari** (iOS): 11+
- **Chrome Mobile** (Android): 60+

### Graceful Degradation

If certain features are unavailable:

- **localStorage unavailable**: History features are disabled, but text cleaning still works
- **Clipboard API unavailable**: Falls back to manual copy method (select and copy)
- **Older browsers**: Core functionality works, but some features may be limited

## Project Structure

```
emoji-text-cleaner/
├── index.html          # Main HTML file with UI and styles
├── src/
│   └── app.js          # Core application logic
├── tests/              # Test files for property-based testing
├── README.md           # This file
└── .kiro/
    └── specs/
        └── emoji-text-cleaner/
            ├── requirements.md  # Feature requirements
            ├── design.md        # System design document
            └── tasks.md         # Implementation tasks
```

## Technical Details

### Core Functions

- **`cleanText(text)`**: Removes all emojis and emojified characters from input text
- **`detectEmoji(text)`**: Detects if text contains any emojis
- **`validateInput(text)`**: Validates input text for processing
- **`saveHistory(cleanedText)`**: Saves cleaned text to localStorage with timestamp
- **`loadHistory()`**: Retrieves all history entries from localStorage
- **`clearHistory()`**: Removes all history from localStorage
- **`handleCleanClick()`**: Handles the clean button click event
- **`copyToClipboard(text)`**: Copies text to system clipboard
- **`displayResult(text)`**: Updates the output display area
- **`showFeedback(message, type)`**: Shows success/error feedback messages
- **`displayHistory()`**: Renders history entries in the UI

### Storage

History is stored in localStorage with the key `emoji_cleaner_history`:

```javascript
[
  {
    "text": "Hello World This is awesome and cool",
    "timestamp": 1699564800000
  },
  {
    "text": "Another cleaned text",
    "timestamp": 1699564700000
  }
]
```

Maximum of 50 history entries are stored. Older entries are automatically removed when the limit is exceeded.

### Security Features

- **Content Security Policy**: Restricts script execution to same-origin only
- **Network Monitoring**: Blocks all fetch and XMLHttpRequest attempts
- **Cookie Protection**: Prevents any cookie creation or modification
- **XSS Prevention**: All user input is treated as text, never executed as HTML
- **No External Resources**: All CSS and JavaScript are inline or local

## Development

### Running Tests

Property-based tests are included to verify correctness properties:

```bash
# Open test files in browser
# tests/test-property-*.html
```

### Code Comments

The source code includes detailed comments explaining:

- Unicode emoji ranges and their purposes
- Emoji detection algorithm
- Complex regex patterns
- Storage error handling
- Privacy and security measures

## License

This project is open source and available for personal and commercial use.

## Contributing

To contribute improvements:

1. Review the requirements in `.kiro/specs/emoji-text-cleaner/requirements.md`
2. Check the design in `.kiro/specs/emoji-text-cleaner/design.md`
3. Make your changes
4. Run the property-based tests to verify correctness
5. Submit your improvements

## Support

For issues or questions:

1. Check the browser console for error messages
2. Verify your browser supports the required features
3. Try clearing browser cache and localStorage
4. Test in a different browser to isolate issues

## Changelog

### Version 1.0.0

- Initial release
- Core emoji removal functionality
- localStorage history persistence
- Responsive design for all devices
- Full keyboard navigation support
- Accessibility features (ARIA labels, screen reader support)
- Privacy and security features
- Property-based testing framework
