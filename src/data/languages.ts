import type { Language } from '../types';

// Only English is implemented for the interface in this version.
export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', native: 'English', interfaceAvailable: true },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', interfaceAvailable: false },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', interfaceAvailable: false },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', interfaceAvailable: false },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', interfaceAvailable: false },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', interfaceAvailable: false }
];

export const languageName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name ?? 'English';
