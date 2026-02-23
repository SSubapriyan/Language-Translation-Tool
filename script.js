// API Configuration
const API_URL = 'https://api.mymemory.translated.net/get';

// Language names mapping for display
const languageNames = {
    'auto': 'Auto Detect',
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'zh': 'Chinese',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'bn': 'Bengali',
    'nl': 'Dutch',
    'el': 'Greek',
    'tr': 'Turkish',
    'vi': 'Vietnamese',
    'th': 'Thai',
    'pl': 'Polish',
    'uk': 'Ukrainian'
};

// DOM Elements
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const translateBtn = document.getElementById('translateBtn');
const swapBtn = document.getElementById('swapBtn');
const copyBtn = document.getElementById('copyBtn');
const speakSourceBtn = document.getElementById('speakSourceBtn');
const speakTargetBtn = document.getElementById('speakTargetBtn');
const clearBtn = document.getElementById('clearBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const inputCharCount = document.getElementById('inputCharCount');
const outputCharCount = document.getElementById('outputCharCount');

// Event Listeners
translateBtn.addEventListener('click', translateText);
swapBtn.addEventListener('click', swapLanguages);
copyBtn.addEventListener('click', copyTranslation);
speakSourceBtn.addEventListener('click', () => speakText(inputText.value, sourceLang.value));
speakTargetBtn.addEventListener('click', () => speakText(outputText.value, targetLang.value));
clearBtn.addEventListener('click', clearAll);
inputText.addEventListener('input', updateCharCount);

// Initialize
updateCharCount();

// Translation Function
async function translateText() {
    const text = inputText.value.trim();
    
    if (!text) {
        showError('Please enter text to translate');
        return;
    }

    const source = sourceLang.value;
    const target = targetLang.value;

    if (source === target) {
        showError('Source and target languages must be different');
        return;
    }

    showLoading(true);
    hideError();

    try {
        const response = await fetch(`${API_URL}?q=${encodeURIComponent(text)}&langpair=${source}|${target}`);
        const data = await response.json();

        if (data.responseStatus === 200) {
            outputText.value = data.responseData.translatedText;
            updateCharCount();
            
            // Show detected language if auto was selected
            if (source === 'auto' && data.responseData.detectedLanguage) {
                const detectedLang = data.responseData.detectedLanguage;
                showMessage(`Detected language: ${languageNames[detectedLang] || detectedLang}`);
            }
        } else {
            throw new Error(data.responseDetails || 'Translation failed');
        }
    } catch (error) {
        showError('Translation failed: ' + error.message);
        console.error('Translation error:', error);
    } finally {
        showLoading(false);
    }
}

// Helper Functions
function swapLanguages() {
    if (sourceLang.value === 'auto') {
        showError('Cannot swap when source is set to auto-detect');
        return;
    }
    
    const temp = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = temp;
    
    // Also swap the text
    const tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;
    
    updateCharCount();
}

async function copyTranslation() {
    if (!outputText.value) {
        showError('No translation to copy');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(outputText.value);
        showMessage('Translation copied to clipboard!');
    } catch (err) {
        showError('Failed to copy text');
    }
}

function speakText(text, lang) {
    if (!text) {
        showError('No text to speak');
        return;
    }
    
    // Remove 'auto' from language code for speech
    const speechLang = lang === 'auto' ? 'en' : lang;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang;
    utterance.rate = 1;
    utterance.pitch = 1;
    
    window.speechSynthesis.speak(utterance);
}

function clearAll() {
    inputText.value = '';
    outputText.value = '';
    updateCharCount();
    hideError();
}

function updateCharCount() {
    inputCharCount.textContent = inputText.value.length;
    outputCharCount.textContent = outputText.value.length;
}

function showLoading(show) {
    loadingSpinner.style.display = show ? 'block' : 'none';
    translateBtn.disabled = show;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(hideError, 5000);
}

function hideError() {
    errorMessage.style.display = 'none';
}

function showMessage(message) {
    // You can enhance this to show a temporary success message
    console.log(message);
    // For now, we'll use a simple alert
    alert(message);
}

// Optional: Auto-translate as user types (with debounce)
let debounceTimer;
inputText.addEventListener('input', () => {
    updateCharCount();
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        if (inputText.value.trim()) {
            translateText();
        }
    }, 1000);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to translate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        translateText();
    }
    
    // Ctrl/Cmd + Shift + S to swap languages
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        swapLanguages();
    }
    
    // Escape to clear
    if (e.key === 'Escape') {
        clearAll();
    }
});

// Initialize with a welcome message
window.addEventListener('load', () => {
    console.log('Language Translation Tool ready!');
});