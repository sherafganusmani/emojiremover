# Design Document

## Overview

The Emoji Text Cleaner is a single-page web application that operates entirely in the browser without any backend infrastructure. The system uses vanilla JavaScript, HTML, and CSS to provide emoji removal functionality with persistent history storage via localStorage. The architecture prioritizes privacy, simplicity, and offline capability.

The application follows a simple event-driven architecture where user interactions trigger text processing functions, which then update the DOM and localStorage. All emoji detection and removal happens client-side using Unicode range detection and character filtering.

## Architecture

The system consists of three main layers:

1. **Presentation Layer** (HTML/CSS): Handles UI rendering and user interaction
2. **Application Layer** (JavaScript): Manages business logic, emoji detection, and text processing
3. **Storage Layer** (localStorage): Persists cleaned text history

```
┌─────────────────────────────────────────┐
│         User Interface (HTML/CSS)       │
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │ Textarea │  │  Button  │  │ Output ││
│  └──────────┘  └──────────┘  └────────┘│
└─────────────────┬───────────────────────┘
                  │ Events
┌─────────────────▼───────────────────────┐
│      Application Logic (JavaScript)     │
│  ┌──────────────┐  ┌──────────────────┐ │
│  │ Text Cleaner │  │ History Manager  │ │
│  │   Module     │  │     Module       │ │
│  └──────────────┘  └──────────────────┘ │
└─────────────────┬───────────────────────┘
                  │ Read/Write
┌─────────────────▼───────────────────────┐
│      Storage (localStorage)             │
│  { cleanedText, timestamp }[]           │
└─────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Text Processing Module

**Responsibilities:**
- Detect emojis and emojified characters in input text
- Remove detected characters while preserving other text
- Validate input text

**Key Functions:**

```javascript
/**
 * Removes all emojis and emojified characters from input text
 * @param {string} text - Input text containing emojis
 * @returns {string} Cleaned text without emojis
 */
function cleanText(text)

/**
 * Detects if text contains emojis or emojified characters
 * @param {string} text - Text to check
 * @returns {boolean} True if emojis detected
 */
function detectEmoji(text)

/**
 * Validates input text for processing
 * @param {string} text - Text to validate
 * @returns {boolean} True if valid
 */
function validateInput(text)
```

### 2. History Management Module

**Responsibilities:**
- Save cleaned text with timestamps to localStorage
- Retrieve history entries
- Manage storage limits and errors

**Key Functions:**

```javascript
/**
 * Saves cleaned text to localStorage with timestamp
 * @param {string} cleanedText - The cleaned text to save
 * @returns {boolean} Success status
 */
function saveHistory(cleanedText)

/**
 * Loads all history entries from localStorage
 * @returns {Array<{text: string, timestamp: number}>} History entries
 */
function loadHistory()

/**
 * Clears all history from localStorage
 */
function clearHistory()
```

### 3. UI Controller Module

**Responsibilities:**
- Handle user interactions
- Update DOM with results
- Manage clipboard operations
- Display feedback messages

**Key Functions:**

```javascript
/**
 * Handles clean button click event
 */
function handleCleanClick()

/**
 * Copies text to clipboard
 * @param {string} text - Text to copy
 */
function copyToClipboard(text)

/**
 * Displays result in output area
 * @param {string} text - Text to display
 */
function displayResult(text)

/**
 * Shows feedback message to user
 * @param {string} message - Message to display
 * @param {string} type - Message type (success/error)
 */
function showFeedback(message, type)
```

### 4. Routing Module (Future Enhancement)

**Responsibilities:**
- Handle hash-based routing for future features
- Manage application state based on URL

**Key Functions:**

```javascript
/**
 * Handles hash change events for routing
 */
function handleHashRouting()

/**
 * Initializes routing system
 */
function initRouter()
```

## Data Models

### History Entry

```javascript
{
  text: string,        // The cleaned text
  timestamp: number    // Unix timestamp in milliseconds
}
```

### Application State

```javascript
{
  inputText: string,           // Current input text
  cleanedText: string,         // Current cleaned output
  history: HistoryEntry[],     // Array of history entries
  isProcessing: boolean        // Processing state flag
}
```

## Emoji Detection and Removal Strategy

### Unicode Emoji Ranges

The system detects emojis using Unicode ranges:

- **Emoticons**: U+1F600 to U+1F64F
- **Miscellaneous Symbols**: U+1F300 to U+1F5FF
- **Transport & Map Symbols**: U+1F680 to U+1F6FF
- **Supplemental Symbols**: U+1F900 to U+1F9FF
- **Symbols and Pictographs**: U+1F1E0 to U+1F1FF
- **Additional ranges**: U+2600 to U+26FF, U+2700 to U+27BF

### Emojified Characters

Common emojified characters to remove:
- Checkmarks: ✓ ✔ ✅
- Arrows: → ← ↑ ↓ ➡ ⬅ ⬆ ⬇
- Symbols: ⛔ ⚠ ❌ ⭐ ❤ ♥
- Geometric shapes: ● ○ ■ □ ◆ ◇

### Removal Algorithm

1. Convert input string to array of characters
2. Filter array, removing characters that match:
   - Unicode emoji ranges
   - Emojified character list
   - Emoji variation selectors (U+FE0F)
   - Zero-width joiners used in emoji sequences (U+200D)
3. Join remaining characters back into string
4. Trim excessive whitespace created by removal


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Unicode emoji removal completeness
*For any* text containing Unicode emojis, after cleaning, the output should contain zero Unicode emoji characters.
**Validates: Requirements 1.3**

### Property 2: Emojified character removal completeness
*For any* text containing emojified characters (✔✅➡⛔⚠ etc.), after cleaning, the output should contain zero emojified characters.
**Validates: Requirements 1.4**

### Property 3: Non-emoji text preservation
*For any* text with emojis inserted at arbitrary positions, after cleaning, all non-emoji characters should remain in their original order and content.
**Validates: Requirements 1.5**

### Property 4: Identity property for emoji-free text
*For any* text containing no emojis or emojified characters, cleaning should return the input unchanged.
**Validates: Requirements 6.3**

### Property 5: History persistence round-trip
*For any* cleaned text saved to history, loading the history should retrieve an entry containing that exact text.
**Validates: Requirements 2.3**

### Property 6: History entry structure
*For any* text saved to history, the localStorage entry should contain exactly two fields: the cleaned text and a timestamp.
**Validates: Requirements 2.2, 2.5**

### Property 7: History chronological ordering
*For any* set of history entries with different timestamps, when displayed, they should be ordered chronologically.
**Validates: Requirements 2.4**

### Property 8: Clipboard copy accuracy
*For any* cleaned text, after copying to clipboard, the clipboard contents should exactly match the cleaned text.
**Validates: Requirements 3.1**

### Property 9: No network transmission
*For any* text cleaning operation, no network requests should be initiated or completed.
**Validates: Requirements 4.1, 4.2**

### Property 10: No cookie usage
*For any* application operation, the document.cookie value should remain empty or unchanged.
**Validates: Requirements 4.3**

### Property 11: Responsive layout integrity
*For any* viewport width between 320px and desktop sizes, all interactive elements should remain visible and functional.
**Validates: Requirements 5.1, 5.3**

### Property 12: Touch event equivalence
*For any* interactive element, touch events should trigger the same behavior as click events.
**Validates: Requirements 5.2**

### Property 13: Accessibility label completeness
*For all* interactive elements (buttons, inputs), each should have an associated label or aria-label attribute.
**Validates: Requirements 8.3**

### Property 14: Visual feedback consistency
*For any* user action (clean, copy, clear), the UI should display feedback within a reasonable timeframe.
**Validates: Requirements 8.5**

## Error Handling

### Input Validation Errors

- **Empty Input**: Display message "Please enter some text to clean" without throwing errors
- **Null/Undefined Input**: Treat as empty string and handle gracefully
- **Very Long Input**: Process normally; no artificial length limits

### Storage Errors

- **localStorage Full**: Catch QuotaExceededError and display message "History storage is full. Cleaning will continue without saving."
- **localStorage Unavailable**: Detect and disable history features gracefully with message "History unavailable in this browser mode"
- **Corrupted History Data**: Clear corrupted entries and continue with empty history

### Clipboard Errors

- **Copy Failed**: Display message "Copy failed. Please select and copy manually."
- **Clipboard API Unavailable**: Fall back to select-and-copy method or display instructions

### Browser Compatibility

- **Feature Detection**: Check for localStorage, clipboard API availability before use
- **Graceful Degradation**: Core cleaning functionality works even if storage/clipboard unavailable

## Testing Strategy

### Unit Testing

The application will use browser-based unit tests to verify:

- **Emoji Detection**: Test that `detectEmoji()` correctly identifies various emoji types
- **Text Cleaning**: Test that `cleanText()` removes emojis while preserving text
- **Storage Operations**: Test save/load/clear history functions
- **UI Interactions**: Test button clicks trigger correct functions
- **Edge Cases**: Empty input, emoji-only input, no-emoji input

### Property-Based Testing

The application will use a JavaScript property-based testing library (fast-check) to verify correctness properties:

- **Library**: fast-check (https://github.com/dubzzz/fast-check)
- **Configuration**: Each property test will run minimum 100 iterations
- **Test Tagging**: Each property test will include a comment referencing the design document property number

Property tests will:
- Generate random text with various emoji combinations
- Verify emoji removal completeness across all inputs
- Test text preservation invariants
- Validate storage round-trip consistency
- Check UI behavior across random inputs

### Manual Testing Checklist

- Open `index.html` directly in browser (offline test)
- Test on mobile devices (responsive design)
- Test with browser DevTools offline mode
- Verify no network requests in Network tab
- Verify no cookies in Application tab
- Test with various emoji combinations from emoji picker

## Security Considerations

### Data Privacy

- **No External Communication**: All processing happens client-side; no data leaves the browser
- **No Tracking**: No analytics, cookies, or fingerprinting code
- **localStorage Only**: Only cleaned text and timestamps stored locally
- **User Control**: Users can clear history at any time

### Content Security

- **No User-Generated Scripts**: Input text is treated as plain text, not executed
- **XSS Prevention**: All output is inserted as text content, not HTML
- **No External Resources**: All CSS/JS inline or local; no CDN dependencies

### Browser Security

- **Same-Origin Policy**: Application respects browser security boundaries
- **localStorage Isolation**: Data isolated per origin
- **Clipboard Permissions**: Uses standard clipboard API with user consent

## Performance Considerations

### Text Processing

- **Algorithm Complexity**: O(n) where n is input length
- **Memory Usage**: Single pass through input; no large intermediate structures
- **Large Text**: Tested with inputs up to 100,000 characters

### Storage

- **History Limit**: Consider limiting to last 50 entries to prevent localStorage bloat
- **Lazy Loading**: Load history only when needed
- **Cleanup**: Provide clear history function

### UI Responsiveness

- **Debouncing**: Consider debouncing for real-time preview (future feature)
- **Async Operations**: Use setTimeout for very large inputs to prevent UI blocking
- **Feedback**: Immediate visual feedback for all actions

## Future Enhancements

### Hash-Based Routing

The application is designed to support future routing via `window.location.hash`:

```javascript
// Future routing structure
function handleHashRouting() {
  const hash = window.location.hash;
  switch(hash) {
    case '#/':
    case '':
      showMainView();
      break;
    case '#/history':
      showHistoryView();
      break;
    case '#/settings':
      showSettingsView();
      break;
  }
}

window.addEventListener('hashchange', handleHashRouting);
```

### Potential Features

- History search and filtering
- Export history as JSON/CSV
- Custom emoji/character blacklist
- Real-time preview as user types
- Batch processing of multiple texts
- Settings page for customization
- Dark mode toggle
