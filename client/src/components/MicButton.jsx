import React, { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function MicButton({
  isListening,
  onStart,
  onStop,
  disabled = false,
  language = 'en'
}) {
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  // Per user specification: "If voice isn't supported, hide the mic without errors"
  if (!isSupported) {
    return null;
  }

  const handleClick = () => {
    if (disabled) return;
    if (isListening) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      title={isListening ? 'Click to stop voice input' : 'Click to speak in your language'}
      aria-label="Voice input microphone"
      className={`relative p-3 rounded-full transition-all duration-300 shadow-md cursor-pointer flex items-center justify-center ${
        disabled
          ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
          : isListening
          ? 'bg-rose-600 text-white ring-4 ring-rose-200 pulsing-mic'
          : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg'
      }`}
    >
      {isListening ? (
        <MicOff className="w-5 h-5 animate-pulse" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  );
}
