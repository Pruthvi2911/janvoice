import React from 'react';
import { Phone, PhoneOff, ShieldCheck, Bot, AlertTriangle, Building2, User } from 'lucide-react';

export default function CallScreen({
  project,
  language = 'en',
  t,
  isIncoming = true,
  onAccept,
  onOptOut,
  callDuration = 0,
  isAISpeaking = false,
  isListening = false
}) {
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-900 text-white rounded-3xl shadow-2xl overflow-hidden border border-slate-700 transition-all">
      {/* Top Banner: Verification & Government Header */}
      <div className="bg-slate-800/90 px-6 py-4 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
            {isIncoming ? t.callScreen.incomingCall : t.callScreen.callConnected}
          </span>
        </div>
        <div className="flex items-center space-x-1.5 bg-emerald-950/80 text-emerald-300 px-3 py-1 rounded-full text-xs font-medium border border-emerald-600/40">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t.callScreen.verifiedDept}</span>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-8 text-center flex flex-col items-center">
        {/* Department Avatar / Logo */}
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center shadow-lg border-2 border-blue-400/40">
            <Building2 className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-emerald-600 rounded-full p-1.5 text-white shadow-md">
            <Bot className="w-4 h-4" />
          </div>
        </div>

        {/* Department Name & Project */}
        <h3 className="text-xl font-bold text-slate-100 max-w-sm mb-1 leading-snug">
          {project?.department || 'Ministry of Infrastructure & Urban Affairs'}
        </h3>
        <p className="text-blue-300 text-sm font-medium mb-3">
          {project?.name || 'Public Works Monitoring Division'}
        </p>

        {/* AI Notice Badge */}
        <div className="inline-flex items-center space-x-2 bg-blue-950/80 border border-blue-700/60 px-3 py-1.5 rounded-full text-xs text-blue-200 mb-6">
          <Bot className="w-3.5 h-3.5 text-blue-400" />
          <span>{t.callScreen.aiNotice}</span>
        </div>

        {/* Security Warning Line - Government compliance */}
        <div className="bg-amber-950/60 border border-amber-600/40 rounded-xl p-3 text-xs text-amber-200/90 text-left flex items-start space-x-2.5 mb-6 w-full">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <span>{t.callScreen.securityWarning}</span>
        </div>

        {/* Call Status / Timer */}
        {!isIncoming && (
          <div className="mb-6 flex flex-col items-center">
            <span className="font-mono text-2xl font-bold text-slate-200">
              {formatTime(callDuration)}
            </span>
            <div className="mt-2 flex items-center space-x-2 text-xs">
              {isAISpeaking && (
                <span className="flex items-center text-blue-400 animate-pulse font-medium">
                  <span className="w-2 h-2 rounded-full bg-blue-400 mr-1.5" />
                  {t.callScreen.speaking}
                </span>
              )}
              {isListening && (
                <span className="flex items-center text-emerald-400 animate-pulse font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
                  {t.callScreen.listening}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons: Accept / Opt Out */}
        {isIncoming ? (
          <div className="grid grid-cols-2 gap-4 w-full pt-2">
            <button
              onClick={onOptOut}
              className="flex items-center justify-center space-x-2 bg-red-600/80 hover:bg-red-600 text-white font-medium py-3.5 px-4 rounded-2xl transition shadow-lg hover:shadow-red-900/40 cursor-pointer"
            >
              <PhoneOff className="w-5 h-5" />
              <span>{t.callScreen.optOut}</span>
            </button>
            <button
              onClick={onAccept}
              className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 px-4 rounded-2xl transition shadow-lg hover:shadow-emerald-900/40 cursor-pointer animate-pulse"
            >
              <Phone className="w-5 h-5" />
              <span>{t.callScreen.acceptCall}</span>
            </button>
          </div>
        ) : (
          <div className="w-full pt-2">
            <button
              onClick={onOptOut}
              className="flex items-center justify-center space-x-2 bg-red-600/90 hover:bg-red-600 text-white font-medium py-3 px-6 rounded-2xl transition shadow mx-auto cursor-pointer text-sm"
            >
              <PhoneOff className="w-4 h-4" />
              <span>{t.callScreen.optOut}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
