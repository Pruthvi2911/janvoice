import en from './en.js';
import hi from './hi.js';
import te from './te.js';

export const translations = { en, hi, te };

export function getTranslation(lang = 'en') {
  return translations[lang] || translations.en;
}
