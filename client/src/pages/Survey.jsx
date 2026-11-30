import React, { useState, useEffect, useRef } from 'react';
import api from '../api/index.js';
import { getTranslation } from '../i18n/index.js';
import CallScreen from '../components/CallScreen.jsx';
import ChatBubble from '../components/ChatBubble.jsx';
import MicButton from '../components/MicButton.jsx';
import {
  Phone,
  PhoneCall,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Volume2,
  VolumeX,
  FastForward,
  Building,
  Languages
} from 'lucide-react';

export default function Survey() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [callState, setCallState] = useState('idle'); // 'idle', 'incoming', 'in_call', 'opted_out', 'completed', 'partial'
  const [surveyData, setSurveyData] = useState(null); // { surveyId, residentId, ... }
  const [messages, setMessages] = useState([]); // [{ id, sender: 'ai'|'user', text, analysis, timestamp }]
  const [inputText, setInputText] = useState('');
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [currentStep, setCurrentStep] = useState(0); // 0: intro, 1..5: Q1..Q5, 'followup'
  const [waitingForFollowup, setWaitingForFollowup] = useState(false);
  const [lastQuestionId, setLastQuestionId] = useState(1);
  const [repeatCount, setRepeatCount] = useState(0);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [summaryData, setSummaryData] = useState(null);

  const chatBottomRef = useRef(null);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);

  const t = getTranslation(selectedLanguage);

  // Fetch projects on load
  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await api.getProjects();
        setProjects(data || []);
        if (data && data.length > 0) {
          setSelectedProjectId(data[0].id.toString());
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      }
    }
    loadProjects();
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAISpeaking]);

  // Call timer
  useEffect(() => {
    if (callState === 'in_call') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Web Speech API - Text to Speech (TTS)
  const speakText = (text) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);

      const langMap = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' };
      utterance.lang = langMap[selectedLanguage] || 'en-IN';
      utterance.rate = 0.95;

      utterance.onstart = () => setIsAISpeaking(true);
      utterance.onend = () => setIsAISpeaking(false);
      utterance.onerror = () => setIsAISpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsAISpeaking(false);
    }
  };

  // Web Speech API - Speech Recognition (STT)
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    try {
      window.speechSynthesis?.cancel();
      const recognition = new SpeechRecognition();
      const langMap = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' };
      recognition.lang = langMap[selectedLanguage] || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const selectedProject = projects.find((p) => p.id.toString() === selectedProjectId.toString());

  // Helper to format question text with dynamic project category label
  const getQuestionText = (qId) => {
    const category = selectedProject?.category || 'roads';
    const categoryLabel = t.categories[category] || category;

    if (qId === 1) return t.dialogue.q1.replace('{categoryLabel}', categoryLabel);
    if (qId === 2) return t.dialogue.q2;
    if (qId === 3) return t.dialogue.q3;
    if (qId === 4) return t.dialogue.q4;
    if (qId === 5) return t.dialogue.q5;
    if (qId === 'followup') return t.dialogue.followup;
    return '';
  };

  // Start Call Simulation
  const handleInitiateCall = () => {
    setCallDuration(0);
    setMessages([]);
    setRepeatCount(0);
    setSummaryData(null);
    setCallState('incoming');
  };

  // Accept incoming call
  const handleAcceptCall = async () => {
    try {
      setIsSubmitting(true);
      const res = await api.startSurvey(Number(selectedProjectId), selectedLanguage);
      setSurveyData(res);
      setCallState('in_call');
      setCurrentStep(0);

      // AI introduces itself and asks permission
      const introText = t.dialogue.intro
        .replace('{department}', res.department || 'Government Infrastructure Dept')
        .replace('{projectName}', res.projectName || 'Infrastructure Project');

      const introMsg = {
        id: 'msg-intro',
        sender: 'ai',
        text: introText,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages([introMsg]);
      speakText(introText);
    } catch (err) {
      alert(`Error starting survey call: ${err.message}`);
      setCallState('idle');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Opt-out from incoming call or during intro
  const handleOptOut = async () => {
    window.speechSynthesis?.cancel();
    if (surveyData?.surveyId) {
      try {
        await api.optOutSurvey(surveyData.surveyId);
      } catch (err) {
        console.error('Opt-out error:', err);
      }
    }
    setCallState('opted_out');
    speakText(t.dialogue.optOutAcknowledgement);
  };

  // Handle user answer submission
  const handleSubmitAnswer = async (answer) => {
    const textToSubmit = (answer || inputText).trim();
    if (!textToSubmit || isSubmitting) return;

    // Check for "No" or "Stop" during Intro step
    if (currentStep === 0) {
      const lower = textToSubmit.toLowerCase();
      if (lower.includes('stop') || lower.includes('no') || lower.includes('nahi') || lower.includes('వద్దు') || lower.includes('లేదు')) {
        setInputText('');
        handleOptOut();
        return;
      }
    }

    setInputText('');
    stopListening();
    setIsSubmitting(true);

    const userMsg = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      residentId: surveyData?.residentId,
      text: textToSubmit,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages((prev) => [...prev, userMsg]);

    // If we were at Intro, transition to Question 1!
    if (currentStep === 0) {
      setCurrentStep(1);
      setLastQuestionId(1);
      const q1Text = getQuestionText(1);
      setTimeout(() => {
        const q1Msg = {
          id: `msg-ai-q1`,
          sender: 'ai',
          text: q1Text,
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages((prev) => [...prev, q1Msg]);
        speakText(q1Text);
        setIsSubmitting(false);
      }, 500);
      return;
    }

    // Submit question answer to backend
    try {
      const isFollowup = waitingForFollowup;
      const questionId = isFollowup ? lastQuestionId : currentStep;
      const questionText = isFollowup ? getQuestionText('followup') : getQuestionText(currentStep);

      const result = await api.submitAnswer({
        surveyId: surveyData.surveyId,
        questionId,
        questionText,
        answerText: textToSubmit,
        isFollowup
      });

      // Update the user message bubble with sentiment & score badges
      userMsg.analysis = result.analysis;
      setMessages((prev) =>
        prev.map((m) => (m.id === userMsg.id ? { ...m, analysis: result.analysis } : m))
      );

      setRepeatCount(0);

      // Check if negative and requires follow-up
      if (result.shouldAskFollowup && !isFollowup) {
        setWaitingForFollowup(true);
        const followupText = getQuestionText('followup');
        setTimeout(() => {
          const aiMsg = {
            id: `msg-ai-f-${Date.now()}`,
            sender: 'ai',
            text: followupText,
            timestamp: new Date().toLocaleTimeString()
          };
          setMessages((prev) => [...prev, aiMsg]);
          speakText(followupText);
          setIsSubmitting(false);
        }, 600);
        return;
      }

      setWaitingForFollowup(false);

      // Check if survey complete
      if (result.isSurveyComplete || currentStep >= 5) {
        setSummaryData(result.summary);
        setTimeout(() => {
          const thankMsg = {
            id: `msg-ai-thanks`,
            sender: 'ai',
            text: t.dialogue.thankYou,
            timestamp: new Date().toLocaleTimeString()
          };
          setMessages((prev) => [...prev, thankMsg]);
          speakText(t.dialogue.thankYou);
          setCallState('completed');
          setIsSubmitting(false);
        }, 600);
      } else {
        // Proceed to next question
        const nextQ = currentStep + 1;
        setCurrentStep(nextQ);
        setLastQuestionId(nextQ);
        const nextQText = getQuestionText(nextQ);

        setTimeout(() => {
          const aiMsg = {
            id: `msg-ai-q${nextQ}`,
            sender: 'ai',
            text: nextQText,
            timestamp: new Date().toLocaleTimeString()
          };
          setMessages((prev) => [...prev, aiMsg]);
          speakText(nextQText);
          setIsSubmitting(false);
        }, 600);
      }
    } catch (err) {
      console.error('Error submitting answer:', err);
      setIsSubmitting(false);
    }
  };

  // Unclear / silent repeat handler (repeat once, then skip / partial)
  const handleRepeatOrSkip = async () => {
    if (repeatCount === 0) {
      // Repeat question once
      setRepeatCount(1);
      const repeatMsgText = `${t.dialogue.unclearRepeat} ${getQuestionText(waitingForFollowup ? 'followup' : currentStep)}`;
      const aiRepeatMsg = {
        id: `msg-ai-repeat-${Date.now()}`,
        sender: 'ai',
        text: repeatMsgText,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, aiRepeatMsg]);
      speakText(repeatMsgText);
    } else {
      // Second time: skip and mark survey as partial
      if (surveyData?.surveyId) {
        await api.finishSurvey(surveyData.surveyId, 'partial');
      }
      setCallState('partial');
      const partialMsg = {
        id: `msg-ai-partial`,
        sender: 'ai',
        text: 'Due to connection or audio silence, the call has ended. Recorded responses have been saved partially.',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, partialMsg]);
    }
  };

  // Quick replies mapping for current step
  const getQuickReplies = () => {
    if (currentStep === 0) {
      return [
        { label: 'Yes, I can speak', value: 'Yes, I am ready to give feedback' },
        { label: 'Stop / Opt Out', value: 'Stop', isOptOut: true }
      ];
    }
    if (currentStep === 1) {
      return [
        { label: t.quickReplies.yes, value: t.quickReplies.yes },
        { label: t.quickReplies.somewhat, value: t.quickReplies.somewhat },
        { label: t.quickReplies.no, value: t.quickReplies.no }
      ];
    }
    if (currentStep === 2) {
      return [
        { label: t.quickReplies.completedWell, value: t.quickReplies.completedWell },
        { label: t.quickReplies.somewhat, value: t.quickReplies.somewhat },
        { label: t.quickReplies.poorlyDone, value: t.quickReplies.poorlyDone }
      ];
    }
    if (currentStep === 3) {
      return [
        { label: t.quickReplies.rating5, value: '5' },
        { label: t.quickReplies.rating4, value: '4' },
        { label: t.quickReplies.rating3, value: '3' },
        { label: t.quickReplies.rating2, value: '2' },
        { label: t.quickReplies.rating1, value: '1' }
      ];
    }
    if (currentStep === 4) {
      return [
        { label: t.quickReplies.noTrouble, value: t.quickReplies.noTrouble },
        { label: t.quickReplies.somewhat, value: 'Minor trouble during construction' },
        { label: t.quickReplies.hadTrouble, value: t.quickReplies.hadTrouble }
      ];
    }
    if (currentStep === 5) {
      return [
        { label: t.quickReplies.noComplaint, value: t.quickReplies.noComplaint },
        { label: 'Poor quality & potholes', value: 'There are potholes and poor quality materials were used' },
        { label: 'Waterlogging & drain blockage', value: 'Severe waterlogging and drain is blocked' },
        { label: 'Officials unresponsive', value: 'Officials are unresponsive to complaints' }
      ];
    }
    if (waitingForFollowup) {
      return [
        { label: 'Substandard material & cracks', value: 'The material used is substandard and cracked' },
        { label: 'Work delayed & left incomplete', value: 'Work was severely delayed and left incomplete' },
        { label: 'Drain overflow & foul smell', value: 'Drain is overflowing with bad smell' },
        { label: 'No water supply in taps', value: 'No water supply reaching household taps' }
      ];
    }
    return [];
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header Bar */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
            <PhoneCall className="w-6 h-6 text-blue-700" />
            <span>{t.nav.survey}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Simulate real automated citizen voice calls in Hindi, English, or Telugu.
          </p>
        </div>

        {/* Configuration selectors: Project & Language */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
            <Building className="w-4 h-4 text-slate-500" />
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              disabled={callState === 'in_call' || callState === 'incoming'}
              className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.state})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
            <Languages className="w-4 h-4 text-slate-500" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              disabled={callState === 'in_call' || callState === 'incoming'}
              className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>

          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            title={speechEnabled ? 'Mute AI voice output' : 'Enable AI voice output'}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              speechEnabled
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-slate-100 border-slate-200 text-slate-400'
            }`}
          >
            {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Interactive Call Container */}
      {callState === 'idle' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 text-center max-w-xl mx-auto my-8">
          <div className="w-20 h-20 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
            <PhoneCall className="w-10 h-10 animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Ready to Simulate Resident Voice Call
          </h2>
          <p className="text-slate-600 text-sm mb-6 max-w-md mx-auto">
            The simulated AI agent will initiate an automated verification call to a nearby resident for{' '}
            <span className="font-semibold text-slate-900">{selectedProject?.name}</span> in{' '}
            <span className="font-semibold text-blue-700">
              {selectedLanguage === 'hi' ? 'Hindi' : selectedLanguage === 'te' ? 'Telugu' : 'English'}
            </span>.
          </p>

          <button
            onClick={handleInitiateCall}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-md transition cursor-pointer flex items-center justify-center space-x-2 text-base"
          >
            <Phone className="w-5 h-5" />
            <span>Initiate Automated Resident Call</span>
          </button>
        </div>
      )}

      {/* Incoming Call Screen */}
      {callState === 'incoming' && (
        <div className="my-6">
          <CallScreen
            project={selectedProject}
            language={selectedLanguage}
            t={t}
            isIncoming={true}
            onAccept={handleAcceptCall}
            onOptOut={handleOptOut}
          />
        </div>
      )}

      {/* Active In-Call Conversation Screen */}
      {callState === 'in_call' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Live Call Header & Controls */}
          <div className="lg:col-span-1">
            <CallScreen
              project={selectedProject}
              language={selectedLanguage}
              t={t}
              isIncoming={false}
              onOptOut={handleOptOut}
              callDuration={callDuration}
              isAISpeaking={isAISpeaking}
              isListening={isListening}
            />

            {/* In-call Helper Actions */}
            <div className="mt-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Call Assistance
              </div>
              <button
                type="button"
                onClick={handleRepeatOrSkip}
                className="w-full flex items-center justify-center space-x-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-3 rounded-xl transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{repeatCount === 0 ? 'Repeat Question (Unclear / Silent)' : 'Skip Question (Partial)'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Chat Transcript & Resident Inputs */}
          <div className="lg:col-span-2 flex flex-col bg-slate-50 rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[620px]">
            {/* Transcript Top Bar */}
            <div className="bg-white px-6 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-semibold text-slate-700">
                  Live Conversation Transcript ({surveyData?.residentId || 'Resident'})
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {currentStep > 0 && currentStep <= 5 ? `Question ${currentStep} of 5` : 'Connecting'}
              </span>
            </div>

            {/* Chat Messages Scroll View */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2">
              {messages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  message={msg}
                  onSpeak={speakText}
                  isSpeakingNow={isAISpeaking}
                />
              ))}
              {isAISpeaking && (
                <div className="text-xs text-blue-600 flex items-center space-x-1.5 pl-10 animate-pulse">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{t.callScreen.speaking}</span>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Quick Reply Tap Options */}
            <div className="bg-slate-100/90 px-4 py-2.5 border-t border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                Quick Resident Responses:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {getQuickReplies().map((qr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (qr.isOptOut) {
                        handleOptOut();
                      } else {
                        handleSubmitAnswer(qr.value);
                      }
                    }}
                    disabled={isSubmitting}
                    className={`text-xs px-3 py-1.5 rounded-xl font-medium transition cursor-pointer ${
                      qr.isOptOut
                        ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                        : 'bg-white text-slate-800 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar: Mic, Text Input, Send Button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitAnswer();
              }}
              className="bg-white p-3 border-t border-slate-200 flex items-center space-x-2"
            >
              <MicButton
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                language={selectedLanguage}
                disabled={isSubmitting}
              />

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isListening ? t.callScreen.listening : 'Speak with mic, select above, or type answer...'}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white p-3 rounded-2xl transition cursor-pointer shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Completed Call Summary Screen */}
      {callState === 'completed' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 max-w-xl mx-auto my-6 text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            Call Completed & Feedback Recorded
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Citizen feedback has been successfully processed and forwarded to the department.
          </p>

          {/* AI Understood Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left mb-6 space-y-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 pb-2">
              {t.callScreen.callSummary}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="text-slate-500">Citizen Identifier:</span>
              <span className="font-semibold text-slate-800">{surveyData?.residentId}</span>

              <span className="text-slate-500">Language:</span>
              <span className="font-semibold text-slate-800">
                {selectedLanguage === 'hi' ? 'Hindi (हिंदी)' : selectedLanguage === 'te' ? 'Telugu (తెలుగు)' : 'English'}
              </span>

              <span className="text-slate-500">Call Duration:</span>
              <span className="font-semibold text-slate-800">{callDuration} seconds</span>

              <span className="text-slate-500">Average Satisfaction:</span>
              <span className="font-semibold text-blue-700">{summaryData?.averageScore || '4.0'} / 5.0</span>

              <span className="text-slate-500">Issues Flagged:</span>
              <span className="font-semibold text-rose-700">{summaryData?.issuesNoted || 'None'}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setCallState('idle')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-2xl shadow transition cursor-pointer"
            >
              Start Another Call Simulation
            </button>
            <a
              href="#/feedback"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-6 rounded-2xl transition inline-flex items-center justify-center"
            >
              View in Citizen Feedback
            </a>
          </div>
        </div>
      )}

      {/* Opted Out Screen */}
      {callState === 'opted_out' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 max-w-md mx-auto my-6 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 rotate-135" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            {t.callScreen.callOptedOut}
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Citizen declined participation. The call was immediately disconnected and recorded as opted out per privacy guidelines.
          </p>
          <button
            onClick={() => setCallState('idle')}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-2xl transition cursor-pointer"
          >
            Return to Simulator Setup
          </button>
        </div>
      )}

      {/* Partial Survey Screen */}
      {callState === 'partial' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 max-w-md mx-auto my-6 text-center">
          <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Survey Marked Partial
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            The resident disconnected or became unresponsive. Responses up to that point have been securely recorded.
          </p>
          <button
            onClick={() => setCallState('idle')}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-2xl transition cursor-pointer"
          >
            Start New Simulation
          </button>
        </div>
      )}
    </div>
  );
}
