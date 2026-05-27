// Internationalization System for WanderWise
// Combines all translations and provides language detection and switching

// Language mappings
const languageMap = {
    'en': 'en', 'en-us': 'en', 'en-gb': 'en',
    'fi': 'fi', 'fi-fi': 'fi',
    'sv': 'sv', 'sv-se': 'sv',
    'no': 'no', 'nb': 'no', 'nn': 'no', 'no-no': 'no',
    'da': 'da', 'da-dk': 'da',
    'nl': 'nl', 'nl-nl': 'nl', 'nl-be': 'nl',
    'ru': 'ru', 'ru-ru': 'ru',
    'pl': 'pl', 'pl-pl': 'pl',
    'de': 'de', 'de-de': 'de', 'de-at': 'de', 'de-ch': 'de',
    'hu': 'hu', 'hu-hu': 'hu',
    'cs': 'cs', 'cs-cz': 'cs',
    'fr': 'fr', 'fr-fr': 'fr', 'fr-ca': 'fr', 'fr-be': 'fr', 'fr-ch': 'fr',
    'it': 'it', 'it-it': 'it', 'it-ch': 'it',
    'es': 'es', 'es-es': 'es', 'es-mx': 'es', 'es-ar': 'es',
    'pt': 'pt', 'pt-pt': 'pt', 'pt-br': 'pt',
    'tr': 'tr', 'tr-tr': 'tr',
    'ar': 'ar', 'ar-sa': 'ar', 'ar-ae': 'ar',
    'ja': 'ja', 'ja-jp': 'ja',
    'ko': 'ko', 'ko-kr': 'ko',
    'zh': 'zh', 'zh-cn': 'zh', 'zh-hans': 'zh',
    'zh-tw': 'tw', 'zh-hant': 'tw',
    'hi': 'hi', 'hi-in': 'hi',
    'uk': 'uk', 'uk-ua': 'uk'
};

// Language names in native form
const languageNames = {
    en: 'English',
    fi: 'Suomi',
    sv: 'Svenska',
    no: 'Norsk',
    da: 'Dansk',
    nl: 'Nederlands',
    ru: 'Русский',
    pl: 'Polski',
    de: 'Deutsch',
    hu: 'Magyar',
    cs: 'Čeština',
    fr: 'Français',
    it: 'Italiano',
    es: 'Español',
    pt: 'Português',
    tr: 'Türkçe',
    ar: 'العربية',
    ja: '日本語',
    ko: '한국어',
    zh: '简体中文',
    tw: '繁體中文',
    hi: 'हिन्दी',
    uk: 'Українська'
};

// Detect user's preferred language
function detectLanguage() {
    // Check localStorage first
    const savedLang = localStorage.getItem('wanderwise_language');
    if (savedLang && languageNames[savedLang]) {
        return savedLang;
    }

    // Detect from browser
    const browserLangs = navigator.languages || [navigator.language || navigator.userLanguage];

    for (const lang of browserLangs) {
        const normalized = lang.toLowerCase();
        if (languageMap[normalized]) {
            return languageMap[normalized];
        }
    }

    // Default to English
    return 'en';
}

// Get translation for a key
function t(key, lang = null) {
    const currentLang = lang || getCurrentLanguage();
    const allTranslations = getAllTranslations();

    if (allTranslations[currentLang] && allTranslations[currentLang][key]) {
        return allTranslations[currentLang][key];
    }

    // Fallback to English
    if (allTranslations['en'] && allTranslations['en'][key]) {
        return allTranslations['en'][key];
    }

    console.warn(`Translation missing for key: ${key} in language: ${currentLang}`);
    return key;
}

// Get current language
function getCurrentLanguage() {
    return document.documentElement.lang || detectLanguage();
}

// Set language
function setLanguage(lang) {
    if (!languageNames[lang]) {
        console.error(`Language ${lang} not supported`);
        return;
    }

    document.documentElement.lang = lang;
    localStorage.setItem('wanderwise_language', lang);
    updatePageContent();
}

// Update all page content with translations
function updatePageContent() {
    const lang = getCurrentLanguage();

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = t(key, lang);

        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = translation;
        } else {
            el.innerHTML = translation;
        }
    });

    // Update document title if needed
    const titleKey = document.querySelector('title')?.getAttribute('data-i18n');
    if (titleKey) {
        document.title = t(titleKey, lang);
    }
}

// Create language selector dropdown
function createLanguageSelector() {
    const selector = document.createElement('div');
    selector.className = 'language-selector';
    selector.innerHTML = `
        <button class="language-btn" id="languageBtn">
            <i class="fas fa-globe"></i>
            <span id="currentLangName">${languageNames[getCurrentLanguage()]}</span>
            <i class="fas fa-chevron-down"></i>
        </button>
        <div class="language-dropdown" id="languageDropdown">
            ${Object.entries(languageNames).map(([code, name]) => `
                <div class="language-option" data-lang="${code}">
                    ${name}
                </div>
            `).join('')}
        </div>
    `;

    return selector;
}

// Initialize language selector
function initLanguageSelector() {
    const navMenu = document.querySelector('.nav-menu');
    if (!navMenu) return;

    const selector = createLanguageSelector();
    navMenu.insertBefore(selector, navMenu.firstChild);

    // Toggle dropdown
    const btn = document.getElementById('languageBtn');
    const dropdown = document.getElementById('languageDropdown');

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });

    // Handle language selection
    dropdown.querySelectorAll('.language-option').forEach(option => {
        option.addEventListener('click', () => {
            const lang = option.getAttribute('data-lang');
            setLanguage(lang);
            document.getElementById('currentLangName').textContent = languageNames[lang];
            dropdown.classList.remove('active');
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
    });
}

// Merge all translation objects
function getAllTranslations() {
    const merged = { ...translations };

    // Merge translations2 if it exists
    if (typeof translations2 !== 'undefined') {
        Object.keys(translations2).forEach(lang => {
            merged[lang] = translations2[lang];
        });
    }

    // Merge translations3 if it exists
    if (typeof translations3 !== 'undefined') {
        Object.keys(translations3).forEach(lang => {
            merged[lang] = translations3[lang];
        });
    }

    return merged;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const detectedLang = detectLanguage();
    setLanguage(detectedLang);
    initLanguageSelector();
});
