import React from 'react';
import { Bot, User, Volume2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function ChatBubble({
  message,
  onSpeak,
  isSpeakingNow = false
}) {
  const isAI = message.sender === 'ai';

  // Sentiment color badges
  const getSentimentBadge = (sentiment, score) => {
    if (!sentiment) return null;
    if (sentiment === 'positive') {
      return (
        <span className="inline-flex items-center text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium border border-emerald-300">
          Positive • {score}/5
        </span>
      );
    }
    if (sentiment === 'neutral') {
      return (
        <span className="inline-flex items-center text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium border border-amber-300">
          Neutral • {score}/5
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-xs bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-medium border border-rose-300">
        Negative • {score}/5
      </span>
    );
  };

  return (
    <div className={`flex w-full my-3 ${isAI ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex items-start max-w-[85%] md:max-w-[75%] ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar */}
        <div
          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
            isAI
              ? 'bg-blue-700 text-white mr-2.5'
              : 'bg-emerald-600 text-white ml-2.5'
          }`}
        >
          {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>

        {/* Bubble Content */}
        <div
          className={`rounded-2xl px-4 py-3 shadow-sm ${
            isAI
              ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
              : 'bg-blue-50 border border-blue-200 text-blue-950 rounded-tr-sm'
          }`}
        >
          {/* Header row in bubble */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1 space-x-2">
            <span>{isAI ? 'JanVoice AI Officer' : message.residentId || 'Resident'}</span>
            {isAI && onSpeak && (
              <button
                onClick={() => onSpeak(message.text)}
                title="Listen aloud"
                className={`p-1 rounded hover:bg-slate-100 text-blue-600 transition ${
                  isSpeakingNow ? 'text-emerald-600 animate-pulse' : ''
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Message Text */}
          <p className="text-sm md:text-base leading-relaxed break-words">
            {message.text}
          </p>

          {/* Analysis metadata badges for resident answer */}
          {!isAI && message.analysis && (
            <div className="mt-2.5 pt-2 border-t border-blue-100 flex flex-wrap items-center gap-1.5">
              {getSentimentBadge(message.analysis.sentiment, message.analysis.score)}
              {message.analysis.complaint_type && (
                <span className="inline-flex items-center text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-medium border border-red-200">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {message.analysis.complaint_type}
                </span>
              )}
              {message.analysis.analyzer === 'gemini-ai' && (
                <span className="inline-flex items-center text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-mono">
                  <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                  AI Analyzed
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
