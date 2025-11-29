// Emoji Text Cleaner - Main Application
// This file contains the core functionality for emoji detection and removal
// 
// Architecture:
// - Privacy & Security: Network monitoring, cookie protection
// - Text Processing: Emoji detection and removal using Unicode ranges
// - History Management: localStorage-based persistence
// - UI Controller: Event handlers and DOM updates
//
// All operations are client-side only. No data leaves the browser.

// ============ Privacy & Security Monitoring ============

/**
 * Monitors for network requests to ensure no data transmission
 * Requirement: 4.1, 4.2
 * 
 * This function overrides the global fetch and XMLHttpRequest APIs
 * to prevent any network communication. This ensures that user data
 * never leaves the browser.
 */
function initNetworkMonitoring() {
    // Override fetch to prevent network requests
    // The Fetch API is the modern way to make HTTP requests
    window.fetch = function(...args) {
        console.error('Network request blocked:', args[0]);
        throw new Error('Network requests are disabled for privacy');
    };

    // Override XMLHttpRequest to prevent network requests
    // XMLHttpRequest is the older way to make HTTP requests
    // We override the open() method which is called before any request is sent
    XMLHttpRequest.prototype.open = function(url, ...args) {
        console.error('XMLHttpRequest blocked:', url);
        throw new Error('Network requests are disabled for privacy');
    };

    // Monitor for external script/style resources
    // This prevents dynamically loading external scripts or stylesheets
    const originalCreateElement = document.createElement;
    document.createElement = function(tagName, ...args) {
        const element = originalCreateElement.call(document, tagName, ...args);
        
        if (tagName === 'script' || tagName === 'link') {
            const originalSetAttribute = element.setAttribute;
            element.setAttribute = function(name, value) {
                if ((tagName === 'script' && name === 'src') || 
                    (tagName === 'link' && name === 'href')) {
                    // Allow only data: and blob: URLs, block external URLs
                    // This prevents loading resources from CDNs or external servers
                    if (value && !value.startsWith('data:') && !value.startsWith('blob:')) {
                        console.warn('External resource blocked:', value);
                        return;
                    }
                }
                return originalSetAttribute.call(this, name, value);
            };
        }
        
        return element;
    };

    console.log('Network monitoring initialized - all external requests are blocked');
}

/**
 * Validates input text for processing
 * @param {string} text - Text to validate
 * @returns {boolean} True if valid (not null, not undefined, is a string)
 * Requirements: 6.1
 * 
 * This function ensures that input is a valid string before processing.
 * It prevents errors from null/undefined values being passed to other functions.
 */
function validateInput(text) {
    if (text === null || text === undefined) {
        return false;
    }
    return typeof text === 'string';
}

/**
 * Detects if text contains emojis or emojified characters
 * @param {string} text - Text to check
 * @returns {boolean} True if emojis detected
 * Requirements: 1.3, 1.4
 * 
 * This function uses Unicode range detection to identify emojis.
 * It checks both standard Unicode emoji ranges and common emojified characters.
 */
function detectEmoji(text) {
    if (!validateInput(text)) {
        return false;
    }

    // Define emoji Unicode ranges as [start, end] pairs
    const emojiRanges = [
        [0x1F600, 0x1F64F],  // Emoticons (U+1F600–U+1F64F)
        [0x1F300, 0x1F5FF],  // Miscellaneous Symbols and Pictographs (U+1F300–U+1F5FF)
        [0x1F680, 0x1F6FF],  // Transport and Map Symbols (U+1F680–U+1F6FF)
        [0x1F900, 0x1F9FF],  // Supplemental Symbols and Pictographs (U+1F900–U+1F9FF)
        [0x1F1E0, 0x1F1FF],  // Flags (Regional Indicator Symbols) (U+1F1E0–U+1F1FF)
        [0x2600, 0x26FF],    // Miscellaneous Symbols (U+2600–U+26FF)
        [0x2700, 0x27BF],    // Dingbats (U+2700–U+27BF)
        [0xFE0F, 0xFE0F],    // Emoji variation selector (U+FE0F)
        [0x200D, 0x200D]     // Zero-width joiner (U+200D)
    ];

    // Emojified characters - common symbols that serve emoji-like purposes
    const emojifiedChars = new Set(['✓', '✔', '✅', '❌', '⭐', '❤', '♥', '→', '←', '↑', '↓', '➡', '⬅', '⬆', '⬇', '⛔', '⚠', '●', '○', '■', '□', '◆', '◇']);

    // Check each character in the text
    // Use Array.from to properly handle surrogate pairs
    for (const char of Array.from(text)) {
        // Use codePointAt to get the full Unicode code point (handles surrogate pairs)
        const codePoint = char.codePointAt(0);
        
        // Check if character is in any emoji range
        for (const [start, end] of emojiRanges) {
            if (codePoint >= start && codePoint <= end) {
                return true;
            }
        }
        
        // Check if character is an emojified character
        if (emojifiedChars.has(char)) {
            return true;
        }
    }

    return false;
}

/**
 * Removes all emojis and emojified characters from input text
 * Preserves all non-emoji text in original order
 * @param {string} text - Input text containing emojis
 * @returns {string} Cleaned text without emojis
 * Requirements: 1.3, 1.4, 1.5
 * 
 * Algorithm:
 * 1. Validate input is a string
 * 2. Filter out characters that match emoji Unicode ranges
 * 3. Remove emojified characters
 * 4. Return cleaned text with all non-emoji characters preserved
 * 
 * Note: JavaScript regex character classes don't support 5-digit Unicode escapes
 * like [\u1F600-\u1F64F], so we use a different approach:
 * - Convert string to array of characters
 * - Filter out characters whose code points fall in emoji ranges
 * - Join back into string
 */
function cleanText(text) {
    if (!validateInput(text)) {
        return '';
    }

    // Define emoji Unicode ranges as [start, end] pairs
    // These are the official Unicode blocks for emojis
    const emojiRanges = [
        [0x1F600, 0x1F64F],  // Emoticons (U+1F600–U+1F64F)
                             // Examples: 😀 😃 😄 😁 😆 😅 🤣 😂
        [0x1F300, 0x1F5FF],  // Miscellaneous Symbols and Pictographs (U+1F300–U+1F5FF)
                             // Examples: 🌀 🌁 🌂 🌃 🌄 🌅 🌆 🌇
        [0x1F680, 0x1F6FF],  // Transport and Map Symbols (U+1F680–U+1F6FF)
                             // Examples: 🚀 🚁 🚂 🚃 🚄 🚅 🚆 🚇
        [0x1F900, 0x1F9FF],  // Supplemental Symbols and Pictographs (U+1F900–U+1F9FF)
                             // Examples: 🤐 🤑 🤒 🤓 🤔 🤕 🤖 🤗
        [0x1F1E0, 0x1F1FF],  // Flags (Regional Indicator Symbols) (U+1F1E0–U+1F1FF)
                             // Examples: 🇺🇸 🇬🇧 🇯🇵 🇫🇷 🇩🇪 🇮🇳 🇧🇷 🇨🇦
        [0x2600, 0x26FF],    // Miscellaneous Symbols (U+2600–U+26FF)
                             // Examples: ☀ ☁ ☂ ☃ ☄ ★ ☆ ☇
        [0x2700, 0x27BF],    // Dingbats (U+2700–U+27BF)
                             // Examples: ✀ ✁ ✂ ✃ ✄ ✅ ✆ ✇
        [0xFE0F, 0xFE0F],    // Emoji variation selector (U+FE0F)
                             // Used to force emoji presentation of characters
        [0x200D, 0x200D]     // Zero-width joiner (U+200D)
                             // Used to combine emojis into sequences
    ];

    // Emojified characters - common symbols that serve emoji-like purposes
    // These are not in the standard emoji Unicode ranges but are commonly used as emojis
    const emojifiedChars = new Set(['✓', '✔', '✅', '❌', '⭐', '❤', '♥', '→', '←', '↑', '↓', '➡', '⬅', '⬆', '⬇', '⛔', '⚠', '●', '○', '■', '□', '◆', '◇']);

    // Helper function to check if a character is in an emoji range
    function isEmojiChar(char) {
        // Use codePointAt to get the full Unicode code point (handles surrogate pairs)
        const codePoint = char.codePointAt(0);
        
        // Check if character is in any emoji range
        for (const [start, end] of emojiRanges) {
            if (codePoint >= start && codePoint <= end) {
                return true;
            }
        }
        
        // Check if character is an emojified character
        if (emojifiedChars.has(char)) {
            return true;
        }
        
        return false;
    }

    // Filter out emoji characters
    // Use Array.from to properly handle surrogate pairs
    let cleaned = Array.from(text)
        .filter(char => !isEmojiChar(char))
        .join('');

    return cleaned;
}

/**
 * Prevents cookie usage and monitors for any attempts
 * Requirement: 4.3
 * 
 * This function overrides the document.cookie property to prevent
 * any cookie creation or modification. This ensures that no tracking
 * cookies or session cookies are created.
 */
function initCookieProtection() {
    // Override document.cookie setter to prevent cookie creation
    // Object.defineProperty allows us to intercept get/set operations
    Object.defineProperty(document, 'cookie', {
        get: function() {
            // Always return empty string when reading cookies
            return '';
        },
        set: function(value) {
            // Log any attempts to write cookies for debugging
            console.warn('Cookie write attempt blocked:', value);
            // Silently ignore cookie writes - don't throw error
        },
        configurable: false  // Prevent this property from being redefined
    });

    console.log('Cookie protection initialized - all cookies are blocked');
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize privacy and security features
    initNetworkMonitoring();
    initCookieProtection();
    
    // Initialize all event listeners and UI
    initializeEventListeners();
    console.log('Emoji Text Cleaner loaded');
});


// ============ History Management Module ============

const HISTORY_STORAGE_KEY = 'emoji_cleaner_history';
const MAX_HISTORY_ENTRIES = 50;

/**
 * Saves cleaned text to localStorage with timestamp
 * Handles QuotaExceededError gracefully
 * Stores only text and timestamp (no user data)
 * @param {string} cleanedText - The cleaned text to save
 * @returns {boolean} Success status
 * Requirements: 2.1, 2.2, 2.5
 * 
 * Storage Format:
 * localStorage[HISTORY_STORAGE_KEY] = JSON.stringify([
 *   { text: "cleaned text", timestamp: 1699564800000 },
 *   { text: "another text", timestamp: 1699564700000 }
 * ])
 * 
 * Most recent entries are stored first (unshift adds to beginning).
 * Maximum of MAX_HISTORY_ENTRIES (50) are kept; older entries are removed.
 */
function saveHistory(cleanedText) {
    if (!validateInput(cleanedText)) {
        return false;
    }

    try {
        // Check if localStorage is available
        // Some browsers disable localStorage in private mode or certain contexts
        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not available');
            return false;
        }

        // Load existing history
        let history = [];
        try {
            // Retrieve the JSON string from localStorage
            const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
            if (stored) {
                // Parse JSON string back into array
                history = JSON.parse(stored);
                // Validate that we got an array (in case data was corrupted)
                if (!Array.isArray(history)) {
                    history = [];
                }
            }
        } catch (parseError) {
            // If JSON parsing fails, start with empty history
            console.warn('Failed to parse history, starting fresh:', parseError);
            history = [];
        }

        // Create new history entry with timestamp
        // Date.now() returns milliseconds since Unix epoch
        const entry = {
            text: cleanedText,
            timestamp: Date.now()
        };

        // Add to beginning of history (most recent first)
        // unshift() adds element to start of array
        history.unshift(entry);

        // Limit history to MAX_HISTORY_ENTRIES to prevent localStorage bloat
        // slice(0, MAX_HISTORY_ENTRIES) keeps only the first MAX_HISTORY_ENTRIES items
        if (history.length > MAX_HISTORY_ENTRIES) {
            history = history.slice(0, MAX_HISTORY_ENTRIES);
        }

        // Save to localStorage
        // JSON.stringify() converts array back to string for storage
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        return true;

    } catch (error) {
        // Handle QuotaExceededError and other storage errors
        // QuotaExceededError occurs when localStorage is full
        if (error.name === 'QuotaExceededError' || error.code === 22) {
            console.warn('localStorage quota exceeded:', error);
            return false;
        }
        console.error('Error saving history:', error);
        return false;
    }
}

/**
 * Loads all history entries from localStorage
 * Parses JSON data safely with error handling
 * Returns array of history entries in chronological order
 * @returns {Array<{text: string, timestamp: number}>} History entries
 * Requirements: 2.3
 * 
 * This function includes multiple layers of error handling:
 * 1. Check if localStorage is available
 * 2. Check if history data exists
 * 3. Parse JSON safely
 * 4. Validate data structure
 * 5. Validate each entry has required fields
 */
function loadHistory() {
    try {
        // Check if localStorage is available
        // Some browsers disable localStorage in private mode or certain contexts
        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not available');
            return [];
        }

        // Retrieve the JSON string from localStorage
        const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!stored) {
            // No history has been saved yet
            return [];
        }

        // Parse JSON string back into array
        const history = JSON.parse(stored);
        
        // Validate that history is an array
        // In case the stored data was corrupted or manually edited
        if (!Array.isArray(history)) {
            console.warn('Invalid history format, returning empty array');
            return [];
        }

        // Validate each entry has required fields
        // This ensures data integrity even if some entries are malformed
        const validHistory = history.filter(entry => {
            return entry && 
                   typeof entry.text === 'string' && 
                   typeof entry.timestamp === 'number';
        });

        return validHistory;

    } catch (error) {
        // If any error occurs (JSON parsing, etc.), return empty array
        // This ensures the app continues to work even if history is corrupted
        console.error('Error loading history:', error);
        return [];
    }
}

/**
 * Clears all history from localStorage
 * Provides user confirmation before clearing
 * @returns {boolean} Success status
 * Requirements: 2.3
 * 
 * This function requires explicit user confirmation before clearing history
 * to prevent accidental data loss.
 */
function clearHistory() {
    try {
        // Check if localStorage is available
        // Some browsers disable localStorage in private mode or certain contexts
        if (typeof localStorage === 'undefined') {
            console.warn('localStorage is not available');
            return false;
        }

        // Request user confirmation before clearing
        // This prevents accidental deletion of history
        const confirmed = confirm('Are you sure you want to clear all history? This cannot be undone.');
        
        if (!confirmed) {
            // User cancelled the operation
            return false;
        }

        // Remove history from localStorage
        // removeItem() deletes the key-value pair from localStorage
        localStorage.removeItem(HISTORY_STORAGE_KEY);
        return true;

    } catch (error) {
        console.error('Error clearing history:', error);
        return false;
    }
}


// ============ UI Controller Module ============

/**
 * Handles clean button click event
 * Gets input text, validates it, cleans it, displays result, saves to history
 * Provides visual feedback
 * Requirements: 1.2, 8.5
 * 
 * Workflow:
 * 1. Get input text from textarea
 * 2. Validate input is not empty
 * 3. Call cleanText() to remove emojis
 * 4. Display cleaned result
 * 5. Save to history
 * 6. Show feedback message
 * 7. Refresh history display
 */
function handleCleanClick() {
    // Get the textarea element and its value
    const inputElement = document.getElementById('input');
    const inputText = inputElement.value;

    // Validate input
    // Check that input is a string and not just whitespace
    if (!validateInput(inputText) || inputText.trim() === '') {
        showFeedback('Please enter some text to clean', 'error');
        return;
    }

    // Clean the text by removing all emojis
    const cleanedText = cleanText(inputText);

    // Display result in output area
    displayResult(cleanedText);

    // Save to history
    // saveHistory() returns false if storage failed
    const saved = saveHistory(cleanedText);
    if (!saved) {
        // Storage failed, but cleaning still worked
        showFeedback('Text cleaned but history could not be saved', 'error');
    } else {
        // Everything succeeded
        showFeedback('Text cleaned successfully!', 'success');
    }

    // Refresh history display to show the new entry
    displayHistory();
}

/**
 * Copies text to clipboard using Clipboard API with fallback
 * Handles copy failures gracefully
 * @param {string} text - Text to copy
 * Requirements: 3.1, 3.3
 * 
 * This function uses a two-tier approach:
 * 1. Try modern Clipboard API (navigator.clipboard.writeText)
 * 2. Fall back to older execCommand method if API unavailable
 * 
 * The Clipboard API is more secure and reliable, but older browsers
 * don't support it, so we need the fallback for compatibility.
 */
function copyToClipboard(text) {
    if (!validateInput(text)) {
        showFeedback('No text to copy', 'error');
        return;
    }

    // Try modern Clipboard API first
    // This is the recommended way to copy to clipboard in modern browsers
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => {
                // Success - show feedback
                showFeedback('Copied to clipboard!', 'success');
            })
            .catch((error) => {
                // Clipboard API failed - try fallback method
                console.error('Clipboard API failed:', error);
                fallbackCopyToClipboard(text);
            });
    } else {
        // Clipboard API not available - use fallback method for older browsers
        fallbackCopyToClipboard(text);
    }
}

/**
 * Fallback method for copying to clipboard using execCommand
 * Used when Clipboard API is not available
 * @param {string} text - Text to copy
 * 
 * This method works in older browsers that don't support the Clipboard API.
 * It creates a temporary textarea, selects it, and uses document.execCommand('copy').
 */
function fallbackCopyToClipboard(text) {
    try {
        // Create a temporary textarea element
        // We use textarea because it's easier to select text in a textarea
        const textarea = document.createElement('textarea');
        textarea.value = text;
        // Position it off-screen so user doesn't see it
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        // Add to DOM so it can be selected
        document.body.appendChild(textarea);

        // Select all text in the textarea
        // This is required before execCommand('copy') will work
        textarea.select();
        // Execute the copy command
        // Returns true if copy was successful, false otherwise
        const successful = document.execCommand('copy');

        // Remove temporary element from DOM
        document.body.removeChild(textarea);

        if (successful) {
            showFeedback('Copied to clipboard!', 'success');
        } else {
            showFeedback('Copy failed. Please select and copy manually.', 'error');
        }
    } catch (error) {
        // If anything goes wrong, show error message
        console.error('Fallback copy failed:', error);
        showFeedback('Copy failed. Please select and copy manually.', 'error');
    }
}

/**
 * Displays result in output area
 * Clears previous results
 * @param {string} text - Text to display
 * Requirements: 1.2
 * 
 * Uses textContent instead of innerHTML for security:
 * - textContent treats input as plain text, not HTML
 * - This prevents XSS attacks from user input
 */
function displayResult(text) {
    const outputElement = document.getElementById('output');
    if (outputElement) {
        // Use textContent to safely display text without parsing HTML
        // This prevents any HTML/JavaScript injection attacks
        outputElement.textContent = text;
    }
}

/**
 * Shows feedback message to user
 * Auto-hides after timeout
 * Supports different message types (success/error)
 * @param {string} message - Message to display
 * @param {string} type - Message type ('success' or 'error')
 * Requirements: 3.2, 3.3, 8.5
 * 
 * The feedback element has aria-live="assertive" for accessibility,
 * so screen readers will announce the message immediately.
 */
function showFeedback(message, type) {
    const feedbackElement = document.getElementById('feedback');
    if (!feedbackElement) {
        return;
    }

    // Set message text using textContent for security
    feedbackElement.textContent = message;
    // Set CSS classes to show feedback and apply styling based on type
    // 'feedback' is the base class, 'show' makes it visible, type is 'success' or 'error'
    feedbackElement.className = `feedback show ${type}`;

    // Auto-hide after 3 seconds
    // This prevents feedback messages from cluttering the UI
    setTimeout(() => {
        // Remove 'show' class to hide the feedback
        feedbackElement.classList.remove('show');
    }, 3000);
}

/**
 * Displays history entries in chronological order
 * Formats timestamps for display
 * Adds click handlers for history items
 * Requirements: 2.4
 * 
 * History is displayed with:
 * - Most recent entries first
 * - Text preview (truncated to 100 characters)
 * - Formatted timestamp using user's locale
 * - Click handler to load entry into output
 */
function displayHistory() {
    const historyList = document.getElementById('historyList');
    if (!historyList) {
        return;
    }

    // Load history from localStorage
    const history = loadHistory();

    // Clear existing content
    historyList.innerHTML = '';

    if (history.length === 0) {
        // Show empty state message
        historyList.innerHTML = '<div class="history-empty">No history yet</div>';
        return;
    }

    // Display history entries in chronological order (most recent first)
    // History is already sorted by loadHistory() with most recent first
    history.forEach((entry) => {
        // Create a div for this history item
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';

        // Format timestamp using user's locale
        // Date.now() returns milliseconds, so entry.timestamp is in milliseconds
        const date = new Date(entry.timestamp);
        const timeString = date.toLocaleString();

        // Create text preview (truncate if too long)
        // Limit preview to 100 characters to keep UI clean
        const textPreview = entry.text.length > 100 
            ? entry.text.substring(0, 100) + '...' 
            : entry.text;

        // Build HTML with escaped text for security
        // escapeHtml() prevents XSS attacks from user input
        historyItem.innerHTML = `
            <div class="history-text">${escapeHtml(textPreview)}</div>
            <div class="history-time">${timeString}</div>
        `;

        // Add click handler to load this history item
        // When user clicks a history item, display its full text
        historyItem.addEventListener('click', () => {
            displayResult(entry.text);
            showFeedback('Loaded from history', 'success');
        });

        // Add to history list
        historyList.appendChild(historyItem);
    });
}

/**
 * Escapes HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 * 
 * This function converts HTML special characters to their entity equivalents:
 * - < becomes &lt;
 * - > becomes &gt;
 * - & becomes &amp;
 * - " becomes &quot;
 * - ' becomes &#39;
 * 
 * This prevents HTML injection attacks when displaying user input.
 * 
 * How it works:
 * 1. Create a temporary div element
 * 2. Set its textContent to the input (this escapes special chars)
 * 3. Read back the innerHTML (which contains escaped entities)
 * 4. Return the escaped string
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    // textContent automatically escapes HTML special characters
    div.textContent = text;
    // innerHTML returns the escaped version
    return div.innerHTML;
}

/**
 * Clears feedback message when Escape key is pressed
 * Requirements: 8.3
 * 
 * This provides keyboard accessibility for dismissing feedback messages.
 * Users can press Escape to close feedback without waiting for auto-hide.
 */
function handleEscapeKey(event) {
    if (event.key === 'Escape') {
        const feedbackElement = document.getElementById('feedback');
        if (feedbackElement) {
            // Remove 'show' class to hide the feedback
            feedbackElement.classList.remove('show');
        }
    }
}

/**
 * Initializes all event listeners
 * Called on DOMContentLoaded
 * Requirements: 1.2, 3.1, 8.3
 * 
 * Sets up:
 * - Button click handlers (clean, copy, clear history)
 * - Keyboard shortcuts (Ctrl+Enter, Escape, Ctrl+Shift+H)
 * - Initial history display
 */
function initializeEventListeners() {
    // ============ Clean Button ============
    // Handles the "Clean Text" button click
    const cleanBtn = document.getElementById('cleanBtn');
    if (cleanBtn) {
        cleanBtn.addEventListener('click', handleCleanClick);
    }

    // ============ Copy Button ============
    // Handles the "Copy" button click
    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const outputElement = document.getElementById('output');
            if (outputElement) {
                const text = outputElement.textContent;
                if (text) {
                    // Copy the cleaned text to clipboard
                    copyToClipboard(text);
                } else {
                    // No text to copy yet
                    showFeedback('No text to copy. Clean some text first.', 'error');
                }
            }
        });
    }

    // ============ Clear History Button ============
    // Handles the "Clear" button click
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', () => {
            if (clearHistory()) {
                // History was cleared successfully
                displayHistory();
                showFeedback('History cleared', 'success');
            }
        });
    }

    // ============ Keyboard Shortcuts in Textarea ============
    // Handles keyboard shortcuts when focused on input textarea
    const inputElement = document.getElementById('input');
    if (inputElement) {
        inputElement.addEventListener('keydown', (event) => {
            // Ctrl+Enter to clean text
            // This allows users to clean text without clicking the button
            if (event.key === 'Enter' && event.ctrlKey) {
                event.preventDefault();
                handleCleanClick();
            }
            
            // Escape key to clear feedback
            if (event.key === 'Escape') {
                handleEscapeKey(event);
            }
        });
    }

    // ============ Global Keyboard Shortcuts ============
    // Handles keyboard shortcuts anywhere on the page
    document.addEventListener('keydown', (event) => {
        // Escape key to clear feedback (global)
        // Works from anywhere on the page
        if (event.key === 'Escape') {
            handleEscapeKey(event);
        }

        // Ctrl+Shift+H to clear history
        // This is a global shortcut for power users
        if (event.ctrlKey && event.shiftKey && event.key === 'H') {
            event.preventDefault();
            const clearHistoryBtn = document.getElementById('clearHistoryBtn');
            if (clearHistoryBtn) {
                clearHistoryBtn.click();
            }
        }
    });

    // ============ Initial Setup ============
    // Load and display initial history when page loads
    displayHistory();
}
