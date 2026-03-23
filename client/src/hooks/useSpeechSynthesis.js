import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for Web Speech Synthesis API (free, browser-native)
 * Supports Hindi and Punjabi voice output.
 */
export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState([]);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(0.9);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      setIsSupported(true);

      const loadVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * Get the best available voice for a language
   * @param {'hi'|'pa'|'en'} lang
   */
  const getBestVoice = useCallback((lang) => {
    const langPrefixes = {
      hi: ['hi-IN', 'hi'],
      pa: ['pa-IN', 'pa-Guru-IN', 'pa'],
      en: ['en-IN', 'en-US', 'en-GB', 'en'],
    };

    const prefixes = langPrefixes[lang] || ['en'];

    for (const prefix of prefixes) {
      const match = voices.find(v => v.lang.startsWith(prefix));
      if (match) return match;
    }

    // Fallback: first available voice
    return voices[0] || null;
  }, [voices]);

  /**
   * Speak text in given language
   */
  const speak = useCallback((text, lang = 'hi') => {
    if (!isSupported || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = volume;
    utterance.rate = rate;
    utterance.pitch = 1;

    const voice = getBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      // Set language code even if no specific voice found
      const langMap = { hi: 'hi-IN', pa: 'pa-IN', en: 'en-IN' };
      utterance.lang = langMap[lang] || 'en-IN';
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [isSupported, volume, rate, getBestVoice]);

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Get voices filtered by language for display
  const getVoicesForLang = useCallback((lang) => {
    const langMap = { hi: 'hi', pa: 'pa', en: 'en' };
    const prefix = langMap[lang] || lang;
    return voices.filter(v => v.lang.startsWith(prefix));
  }, [voices]);

  return {
    isSpeaking,
    isSupported,
    voices,
    volume,
    rate,
    setVolume,
    setRate,
    speak,
    stop,
    getBestVoice,
    getVoicesForLang,
  };
}
