
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ViewType, EmergencyPhrase, RehearsalScenario, DailyLesson, MoodResponse } from './types';
import { EMERGENCY_PHRASES, WEEKDAY_LESSONS, WEEKEND_LESSONS, MOOD_RESPONSES, DAILY_GREETINGS } from './constants';
import { 
  generateComfortMessage, 
  getDailyLessonResponse, 
  DailyLessonResponse, 
  validateRewriteAndGenerateDiary, 
  ValidationResult, 
  startRoleplay, 
  getChatRoleplayResponse, 
  ChatMessage, 
  getRoleplayFeedback,
  getWordDefinition,
  WordDefinition,
  getRealityReaction
} from './services/gemini';
import { saveToDatabase, updateDatabaseWithRule, fetchScenarios, addScenario, saveVocabulary, fetchWeeklyRealityLogs, saveRealityLog } from './services/database';

// --- Sub-components ---

const Avatar: React.FC<{ mood?: string; customEmoji?: string; size?: string }> = ({ mood, customEmoji, size = "w-32 h-32" }) => {
  const getEmoji = () => {
    if (customEmoji) return customEmoji;
    switch (mood) {
      case 'happy': return '😊';
      case 'cool': return '😎';
      case 'caring': return '🥰';
      case 'studious': return '🧐';
      case 'morning': return '☀️';
      case 'proud': return '🥳';
      case 'sad': return '🥺';
      default: return '👋';
    }
  };
  return (
    <div className={`${size} bg-white rounded-full flex items-center justify-center text-6xl shadow-lg border-4 border-pink-200 animate-bounce transition-all duration-300`}>
      {getEmoji()}
    </div>
  );
};

const SpeechBubble: React.FC<{ text: string; subtext?: string; isLoading?: boolean }> = ({ text, subtext, isLoading }) => {
  return (
    <div className="relative bg-white p-6 rounded-3xl shadow-md w-full max-w-sm mx-auto border border-pink-100 transition-all duration-300 animate-fadeIn">
      {isLoading ? (
        <div className="flex gap-2 justify-center py-4">
          <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse delay-75"></div>
          <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse delay-150"></div>
        </div>
      ) : (
        <>
          <p className="text-xl font-semibold text-gray-800 text-center leading-relaxed whitespace-pre-line">
            {text}
          </p>
          {subtext && (
            <div className="mt-3 pt-3 border-t border-pink-50">
              <p className="text-sm text-pink-500 text-center italic leading-snug whitespace-pre-line">
                {subtext}
              </p>
            </div>
          )}
        </>
      )}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white rotate-45 border-l border-t border-pink-100"></div>
    </div>
  );
};

const RealityHistoryModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  log: any;
}> = ({ isOpen, onClose, log }) => {
  if (!isOpen || !log) return null;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 animate-bounceIn border-2 border-pink-50">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-1 bg-gray-100 rounded-full" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Memory Lane ✨</h3>
        
        <div className="space-y-6">
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">My Note</p>
            <p className="text-gray-700 italic text-sm leading-relaxed">
              {log.note ? `"${log.note}"` : "No details recorded for this entry."}
            </p>
          </div>

          <div className="bg-pink-50/50 p-4 rounded-2xl border border-pink-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs">🤵‍♂️</span>
              <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">His Words</p>
            </div>
            <p className="text-gray-800 font-medium text-sm leading-relaxed">
              {log.reaction || "I was so proud of you that day, darling!"}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 bg-gray-800 text-white py-4 rounded-2xl font-bold text-lg active:scale-95 transition-all"
        >
          Close Memory ❤️
        </button>
      </div>
    </div>
  );
};

const RealityCheckInModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLog: (note: string) => void;
  loading: boolean;
}> = ({ isOpen, onClose, onLog, loading }) => {
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 animate-bounceIn">
        <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">I Spoke English! 🗣️</h3>
        <p className="text-gray-500 text-sm text-center mb-6">What did you do? (e.g., ordered a latte, asked for directions)</p>
        
        <textarea
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="I asked the barista for a bag today..."
          className="w-full p-4 rounded-2xl border-2 border-pink-100 bg-gray-50 text-gray-800 outline-none focus:border-pink-300 transition-all resize-none h-32 mb-6"
        />
        
        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              if (note.trim()) onLog(note);
            }}
            disabled={loading || !note.trim()}
            className="w-full bg-pink-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Recording..." : "Log It! 🚀"}
          </button>
          <button
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-500 py-3 rounded-2xl font-semibold active:scale-95 transition-all"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};

const WeeklyStreakBar: React.FC<{ logs: any[]; onLogClick: () => void; onDayClick: (log: any) => void }> = ({ logs, onLogClick, onDayClick }) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  const logDaysMap = useMemo(() => {
    const map: Record<number, any> = {};
    logs.forEach(log => {
      const d = new Date(log.created_at);
      let dayIdx = d.getDay(); // 0 (Sun) to 6 (Sat)
      const mappedIdx = dayIdx === 0 ? 6 : dayIdx - 1; // Map to 0 (Mon) to 6 (Sun)
      // If multiple logs exist for a day, the latest one wins for the history view
      map[mappedIdx] = log;
    });
    return map;
  }, [logs]);

  return (
    <div className="w-full bg-white/70 backdrop-blur-md p-4 rounded-[2rem] border border-white/40 shadow-sm flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2 w-full">
        <p className="text-[9px] font-bold text-pink-400 uppercase tracking-[0.2em]">Reality Practice Streak</p>
        <div className="flex justify-between w-full px-1">
          {days.map((day, idx) => {
            const logForDay = logDaysMap[idx];
            const isActive = !!logForDay;
            return (
              <div key={day} className="flex flex-col items-center gap-1">
                <button 
                  onClick={() => isActive && onDayClick(logForDay)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] transition-all duration-500 ${
                    isActive ? 'bg-green-400 text-white shadow-sm scale-105 active:scale-90' : 'bg-gray-200 text-gray-400 cursor-default'
                  }`}
                >
                  {isActive ? '✓' : day[0]}
                </button>
                <span className={`text-[8px] font-bold ${isActive ? 'text-green-500' : 'text-gray-400'}`}>{day}</span>
              </div>
            );
          })}
        </div>
      </div>
      
      <button
        onClick={onLogClick}
        className="w-full bg-pink-400 text-white py-2.5 rounded-xl font-bold text-xs shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2"
      >
        <span>🗣️</span> I Spoke English Today!
      </button>
    </div>
  );
};

const DictionarySheet: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  word: string; 
  definition: WordDefinition | null; 
  loading: boolean;
  onSave: () => void;
  isSaving: boolean;
  hasSaved: boolean;
}> = ({ isOpen, onClose, word, definition, loading, onSave, isSaving, hasSaved }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center animate-fadeIn">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-t-[2.5rem] shadow-2xl p-8 animate-slideUp z-10 border-t border-pink-100">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          ✕
        </button>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="w-12 h-12 border-4 border-pink-100 border-t-pink-400 rounded-full animate-spin"></div>
            <p className="text-gray-400 font-medium italic">Searching for "{word}"...</p>
          </div>
        ) : definition ? (
          <div className="space-y-6">
            <div className="flex items-baseline gap-3">
              <h3 className="text-2xl font-bold text-gray-800 tracking-tight">{definition.word}</h3>
              <span className="text-pink-400 font-mono text-xs">{definition.phonetic}</span>
            </div>

            <div className="grid gap-4">
              <div className="bg-pink-50 p-4 rounded-2xl border border-pink-100">
                <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1">Definition</p>
                <p className="text-gray-700 text-sm leading-relaxed">{definition.definition_en}</p>
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">中文翻译</p>
                <p className="text-gray-700 text-sm leading-relaxed font-semibold">{definition.definition_cn}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1">Example</p>
                <p className="text-gray-600 text-sm leading-relaxed italic">"{definition.example}"</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-3 mt-4">
              <button 
                onClick={onClose}
                className="w-full bg-gray-800 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-gray-900 active:scale-95 transition-all"
              >
                Got it! ❤️
              </button>
              
              <button 
                onClick={onSave}
                disabled={isSaving || hasSaved}
                className={`w-full py-4 rounded-2xl font-bold border-2 transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  hasSaved 
                    ? 'bg-green-50 border-green-200 text-green-600' 
                    : 'bg-white border-pink-100 text-pink-500 hover:bg-pink-50'
                }`}
              >
                <span>{hasSaved ? '✅' : '⭐️'}</span>
                {isSaving ? 'Saving...' : hasSaved ? 'Saved! ✅' : 'Save to Notebook ⭐️'}
              </button>
            </div>
          </div>
        ) : (
          <p className="py-12 text-center text-gray-400">Sorry, I couldn't find that.</p>
        )}
      </div>
    </div>
  );
};

// --- Utils ---

const speakText = (text: string) => {
  if (!window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang.includes('GB') && v.name.includes('Google')) || voices.find(v => v.lang.includes('GB')) || voices[0];
  if (gbVoice) utterance.voice = gbVoice;
  utterance.lang = 'en-GB';
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
};

// --- Daily Lesson Flow Components ---

const DailyLessonOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [userMood, setUserMood] = useState<MoodResponse | null>(null);
  const [userInput, setUserInput] = useState("");
  const [reinforcementInput, setReinforcementInput] = useState("");
  const [aiResponse, setAiResponse] = useState<DailyLessonResponse | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentRowId, setCurrentRowId] = useState<number | null>(null);

  const lesson = useMemo(() => {
    const today = new Date().getDay();
    if (today === 0 || today === 6) {
      return WEEKEND_LESSONS[Math.floor(Math.random() * WEEKEND_LESSONS.length)];
    }
    return WEEKDAY_LESSONS[today];
  }, []);

  const randomGreeting = useMemo(() => {
    return DAILY_GREETINGS[Math.floor(Math.random() * DAILY_GREETINGS.length)];
  }, []);

  const handleMoodSelect = (mood: MoodResponse) => {
    setUserMood(mood);
    setTimeout(() => setStep(2), 1500);
  };

  const handleFirstReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || loading) return;

    setLoading(true);
    const result = await getDailyLessonResponse(lesson.test.question, userInput);
    
    if (result.follow_up) {
      const dbRow = await saveToDatabase(userInput, result.correction);
      if (dbRow) setCurrentRowId(dbRow.id);
    }

    setAiResponse(result);
    setLoading(false);
    setStep(4);
  };

  const handleReinforcementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reinforcementInput.trim() || loading) return;
    
    setLoading(true);
    const result = await validateRewriteAndGenerateDiary(
      lesson.theme,
      userInput,
      aiResponse?.correction || "",
      reinforcementInput
    );
    
    setValidationResult(result);
    setLoading(false);
    
    if (result.isCorrect) {
      setStep(6);
    } else {
      setStep(7);
    }
  };

  const handleNextFromFeedback = async () => {
    if (aiResponse?.follow_up) {
      setStep(5); // Go to Reinforcement
    } else {
      setLoading(true);
      const result = await validateRewriteAndGenerateDiary(
        lesson.theme,
        userInput,
        "Perfect!",
        userInput
      );
      setValidationResult(result);
      setLoading(false);
      setStep(7); // Go to Diary directly if perfect
    }
  };

  const handleCollectRule = async () => {
    if (currentRowId && validationResult?.grammar_rule) {
      setLoading(true);
      await updateDatabaseWithRule(currentRowId, validationResult.grammar_rule);
      setLoading(false);
    }
    setStep(7); // Move to Diary
  };

  return (
    <div className="fixed inset-0 bg-pink-50 z-50 flex flex-col p-6 animate-fadeIn overflow-y-auto no-scrollbar">
      <div className="w-full flex justify-between mb-8 px-4">
        {[1, 2, 3, 4, 5, 6, 7].map(s => (
          <div key={s} className={`h-2 flex-1 mx-1 rounded-full transition-all duration-500 ${step >= s ? 'bg-pink-400' : 'bg-pink-200'}`} />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center">
        {step === 1 && (
          <div className="w-full flex flex-col items-center gap-6 animate-slideUp">
            <Avatar mood={userMood ? 'happy' : 'morning'} />
            <SpeechBubble 
              text={userMood ? userMood.reply : randomGreeting} 
              subtext={!userMood ? "How are you feeling today?" : ""}
            />
            {!userMood && (
              <div className="grid grid-cols-1 gap-3 w-full max-w-xs mt-4">
                {MOOD_RESPONSES.map(m => (
                  <button 
                    key={m.label} 
                    onClick={() => handleMoodSelect(m)}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100 text-lg font-semibold hover:bg-pink-100 transition-all flex items-center justify-center gap-3 active:scale-95"
                  >
                    <span>{m.emoji}</span> {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="w-full flex flex-col items-center gap-4 animate-slideUp">
            <div className="text-center mb-2">
              <span className="bg-pink-200 text-pink-600 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                {lesson.theme}
              </span>
              <h2 className="text-2xl font-bold text-gray-800 mt-2">{lesson.scenario}</h2>
            </div>
            
            <div className="w-full flex flex-col gap-3">
              {lesson.phrases.map((p, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-lg font-bold text-gray-800">{p.en}</p>
                    <span className="text-xs text-pink-400 font-mono">{p.pron}</span>
                  </div>
                  <p className="text-sm text-gray-500">{p.zh}</p>
                </div>
              ))}
            </div>

            <div className="bg-yellow-50 p-4 rounded-2xl border border-yellow-100 w-full mt-2">
              <p className="text-xs font-bold text-yellow-600 uppercase mb-1">💡 Cultural Tip</p>
              <p className="text-sm text-gray-700 leading-relaxed italic">"{lesson.culturalTip}"</p>
            </div>

            <button 
              onClick={() => setStep(3)}
              className="mt-6 w-full bg-pink-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all"
            >
              Let's Chat! 💬
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="w-full flex flex-col items-center gap-6 animate-slideUp">
            <Avatar mood="studious" />
            <SpeechBubble 
              isLoading={loading}
              text={lesson.test.question}
              subtext={lesson.test.hint}
            />
            
            {!loading && (
              <form onSubmit={handleFirstReply} className="w-full max-w-sm mt-2 space-y-4">
                <textarea
                  autoFocus
                  rows={4}
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type your reply here..."
                  className="w-full p-6 rounded-[2rem] border-2 border-pink-200 bg-white shadow-inner text-gray-800 text-lg outline-none focus:border-pink-400 transition-colors resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl font-bold text-lg shadow-md transition-all active:scale-95 bg-blue-400 text-white hover:bg-blue-500"
                >
                  Send Reply ❤️
                </button>
              </form>
            )}

            {loading && (
              <p className="text-pink-400 text-sm font-medium animate-pulse mt-4">Thinking of a reply...</p>
            )}
          </div>
        )}

        {step === 4 && aiResponse && (
          <div className="w-full flex flex-col items-center gap-6 animate-slideUp">
            <Avatar customEmoji={aiResponse.mood_emoji} />
            <SpeechBubble text={aiResponse.reply} isLoading={loading} />

            {!loading && (
              <div className="w-full max-w-sm bg-white p-5 rounded-3xl border-2 border-dashed border-blue-200 shadow-sm animate-fadeIn">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">✨</span>
                  <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">Learning Note</p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed italic">
                  {aiResponse.correction}
                </p>
              </div>
            )}

            {!loading && (
              <button
                onClick={handleNextFromFeedback}
                className="w-full max-w-sm py-4 rounded-2xl font-bold text-lg shadow-md transition-all active:scale-95 bg-pink-400 text-white hover:bg-pink-500"
              >
                Next Step ➔
              </button>
            )}
          </div>
        )}

        {step === 5 && aiResponse?.follow_up && (
          <div className="w-full flex flex-col items-center gap-4 animate-slideUp">
            <div className="bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Reinforcement Loop</div>
            <Avatar mood="cool" />
            
            <SpeechBubble text={aiResponse.follow_up.question} subtext="Practice makes perfect, darling!" isLoading={loading} />

            {!loading && (
              <form onSubmit={handleReinforcementSubmit} className="w-full max-w-sm mt-2 space-y-4">
                <textarea
                  autoFocus
                  rows={4}
                  value={reinforcementInput}
                  onChange={(e) => setReinforcementInput(e.target.value)}
                  placeholder="Rewrite your sentence here..."
                  className="w-full p-6 rounded-[2rem] border-2 border-blue-200 bg-white shadow-inner text-gray-800 text-lg outline-none focus:border-blue-400 transition-colors resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl font-bold text-lg shadow-md transition-all active:scale-95 bg-blue-500 text-white hover:bg-blue-600"
                >
                  Check Correction 🚀
                </button>
              </form>
            )}
          </div>
        )}

        {step === 6 && validationResult && (
          <div className="w-full flex flex-col items-center gap-6 animate-bounceIn py-4">
            <div className="bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Success!</div>
            <Avatar customEmoji="🥳" />
            <SpeechBubble text="You nailed it! Your English is getting so natural." />

            <div className="w-full max-w-sm bg-white rounded-[2rem] border-4 border-yellow-200 shadow-xl p-6 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-white px-4 py-1 rounded-full text-xs font-bold uppercase shadow-sm">
                ✨ Pocket Wisdom
              </div>
              <div className="text-center py-4">
                <p className="text-lg font-semibold text-gray-800 leading-relaxed italic">
                  {validationResult.grammar_rule}
                </p>
              </div>
            </div>

            <button 
              onClick={handleCollectRule}
              disabled={loading}
              className="w-full max-w-sm bg-yellow-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {loading ? "Saving..." : "Collect this Rule 📥"}
            </button>
          </div>
        )}

        {step === 7 && validationResult && (
          <div className="w-full flex flex-col items-center gap-6 animate-fadeIn py-4">
             <Avatar customEmoji={validationResult.mood_emoji} />
             <div className="bg-[#fff9e6] p-8 rounded-lg shadow-xl border border-[#ede1b1] w-full max-w-sm relative overflow-hidden transform rotate-1">
                <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', backgroundSize: '100% 2rem', marginTop: '0.5rem' }}></div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6 border-b border-[#d4c58a] pb-2">
                    <h3 className="text-[#a18a3d] font-bold tracking-widest uppercase text-xs">Today's Diary</h3>
                    <div className="text-2xl opacity-40">🖋️</div>
                  </div>
                  <p className="text-xl font-medium text-[#4a422a] leading-[2rem] italic whitespace-pre-line font-serif">{validationResult.diaryEntry}</p>
                </div>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-yellow-200 opacity-50 rotate-2"></div>
             </div>
             <button onClick={onComplete} className="mt-4 bg-gray-800 text-white px-12 py-4 rounded-full font-bold shadow-lg hover:bg-gray-900 transition-all active:scale-95">Close Diary ❤️</button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>(ViewType.HOME);
  const [message, setMessage] = useState("Good morning, sunshine! Ready for our daily English dose?");
  const [subMessage, setSubMessage] = useState("Tap a button below to get started!");
  const [mood, setMood] = useState('happy');
  const [loading, setLoading] = useState(false);
  const [selectedEmergency, setSelectedEmergency] = useState<EmergencyPhrase | null>(null);
  
  // Reality Check-in State
  const [realityLogs, setRealityLogs] = useState<any[]>([]);
  const [isRealityModalOpen, setIsRealityModalOpen] = useState(false);
  const [isRealityLoading, setIsRealityLoading] = useState(false);
  const [selectedHistoryLog, setSelectedHistoryLog] = useState<any | null>(null);

  // Roleplay Specific State
  const [rehearsalStep, setRehearsalStep] = useState<'SELECT' | 'CHAT' | 'FEEDBACK'>('SELECT');
  const [currentScenario, setCurrentScenario] = useState<any | null>(null);
  const [dbScenarios, setDbScenarios] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionFeedback, setSessionFeedback] = useState("");

  // Dictionary State
  const [isDictOpen, setIsDictOpen] = useState(false);
  const [dictWord, setDictWord] = useState("");
  const [dictLoading, setDictLoading] = useState(false);
  const [dictData, setDictData] = useState<WordDefinition | null>(null);
  const [isSavingVocab, setIsSavingVocab] = useState(false);
  const [hasSavedVocab, setHasSavedVocab] = useState(false);

  // Floating Lookup Button State
  const [floatingBtn, setFloatingBtn] = useState<{ x: number; y: number; text: string; visible: boolean }>({ x: 0, y: 0, text: "", visible: false });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Load weekly reality logs on start
  useEffect(() => {
    const loadLogs = async () => {
      const data = await fetchWeeklyRealityLogs();
      setRealityLogs(data);
    };
    loadLogs();
  }, []);

  // Highlight selection detection logic
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      
      if (text && text.length > 0) {
        const range = selection?.getRangeAt(0);
        const rect = range?.getBoundingClientRect();
        
        if (rect) {
          setFloatingBtn({
            x: rect.left + rect.width / 2,
            y: rect.top - 40,
            text,
            visible: true
          });
        }
      } else {
        setFloatingBtn(prev => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener('selectionchange', handleSelection);
    return () => document.removeEventListener('selectionchange', handleSelection);
  }, []);

  // Load scenarios from DB
  useEffect(() => {
    if (view === ViewType.REHEARSAL) {
      const load = async () => {
        const data = await fetchScenarios();
        setDbScenarios(data);
      };
      load();
    }
  }, [view]);

  const handleDailyMission = () => setView(ViewType.DAILY);

  const handleComfort = async () => {
    setLoading(true);
    setMood('caring');
    const newMessage = await generateComfortMessage();
    setMessage(newMessage);
    setSubMessage("I'm always cheering for you!");
    setLoading(false);
    setView(ViewType.HOME);
  };

  const handleRealityLog = async (note: string) => {
    setIsRealityLoading(true);
    try {
      const reaction = await getRealityReaction(note);
      const savedLog = await saveRealityLog(note, reaction);
      
      if (savedLog) {
        setRealityLogs(prev => [...prev, savedLog]);
        setMessage(reaction);
        setSubMessage("You're my hero, babe! ❤️");
        setMood('proud');
        setIsRealityModalOpen(false);
      }
    } catch (error) {
      console.error("Reality log error:", error);
    } finally {
      setIsRealityLoading(false);
    }
  };

  const handleEmergencyClick = (phrase: EmergencyPhrase) => {
    setSelectedEmergency(phrase);
    setMood('cool');
    setMessage(phrase.english);
    setSubMessage(`Pronunciation: ${phrase.pronunciation}`);
  };

  const handleAddCustomScenario = async () => {
    const title = window.prompt("Name your new scenario: (e.g., 'At the Post Office')");
    if (title && title.trim()) {
      setLoading(true);
      await addScenario(title.trim());
      const data = await fetchScenarios();
      setDbScenarios(data);
      setLoading(false);
    }
  };

  const startRehearsal = async (scenario: any) => {
    setLoading(true);
    setCurrentScenario(scenario);
    setRehearsalStep('CHAT');
    setChatMessages([]);
    
    const result = await startRoleplay(scenario.title);
    const initialMsg: ChatMessage = { role: 'model', parts: [{ text: result.reply }] };
    setChatMessages([initialMsg]);
    speakText(result.reply);
    setMood('studious');
    setLoading(false);
  };

  const handleRehearsalSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!userInput.trim() || !currentScenario || loading) return;

    const userMsg: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setUserInput("");
    setLoading(true);

    const reply = await getChatRoleplayResponse(newHistory, currentScenario.title);
    const botMsg: ChatMessage = { role: 'model', parts: [{ text: reply }] };
    setChatMessages([...newHistory, botMsg]);
    speakText(reply);
    setLoading(false);
  };

  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-GB';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setUserInput(transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
  };

  const handleFinishRoleplay = async () => {
    setLoading(true);
    const feedback = await getRoleplayFeedback(chatMessages);
    setSessionFeedback(feedback);
    setRehearsalStep('FEEDBACK');
    setLoading(false);
  };

  const handleBackToScenarios = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setRehearsalStep('SELECT');
    setCurrentScenario(null);
    setChatMessages([]);
  };

  const handleLookupWord = async (text: string) => {
    setFloatingBtn(prev => ({ ...prev, visible: false }));
    window.getSelection()?.removeAllRanges();

    const cleanText = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
    if (!cleanText) return;

    setDictWord(cleanText);
    setIsDictOpen(true);
    setDictLoading(true);
    setDictData(null);
    setHasSavedVocab(false); // Reset saved status for new lookup

    try {
      const def = await getWordDefinition(cleanText, currentScenario?.title || "daily life");
      setDictData(def);
    } catch (error) {
      console.error("Lookup failed:", error);
    } finally {
      setDictLoading(false);
    }
  };

  const handleSaveToVocab = async () => {
    if (!dictData || hasSavedVocab || isSavingVocab) return;

    setIsSavingVocab(true);
    const success = await saveVocabulary({
      word: dictData.word,
      phonetic: dictData.phonetic,
      definition_en: dictData.definition_en,
      definition_cn: dictData.definition_cn,
      example: dictData.example,
      scenario: currentScenario?.title || "daily life"
    });

    if (success) {
      setHasSavedVocab(true);
    }
    setIsSavingVocab(false);
  };

  const makeWordsClickable = (text: string) => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((token, i) => {
      if (/\s+/.test(token)) return token;
      return (
        <span 
          key={i} 
          onClick={() => handleLookupWord(token)}
          className="clickable-word hover:text-blue-600 transition-colors"
        >
          {token}
        </span>
      );
    });
  };

  const resetToHome = () => {
    setView(ViewType.HOME);
    setMessage("What's on your mind now?");
    setSubMessage("I'm here for you all day.");
    setMood('happy');
    setSelectedEmergency(null);
    setRehearsalStep('SELECT');
    setCurrentScenario(null);
    setChatMessages([]);
  };

  return (
    <div className="h-screen w-full bg-pink-50 flex flex-col items-center p-0 overflow-y-auto no-scrollbar max-w-md mx-auto relative shadow-2xl transition-all">
      
      <DictionarySheet 
        isOpen={isDictOpen} 
        onClose={() => setIsDictOpen(false)}
        word={dictWord}
        definition={dictData}
        loading={dictLoading}
        onSave={handleSaveToVocab}
        isSaving={isSavingVocab}
        hasSaved={hasSavedVocab}
      />

      <RealityCheckInModal
        isOpen={isRealityModalOpen}
        onClose={() => setIsRealityModalOpen(false)}
        onLog={handleRealityLog}
        loading={isRealityLoading}
      />

      <RealityHistoryModal
        isOpen={!!selectedHistoryLog}
        onClose={() => setSelectedHistoryLog(null)}
        log={selectedHistoryLog}
      />

      {/* Floating Lookup Button */}
      {floatingBtn.visible && (
        <button
          className="fixed z-[110] bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xl flex items-center gap-1.5 transition-all transform -translate-x-1/2 animate-bounceIn"
          style={{ top: floatingBtn.y, left: floatingBtn.x }}
          onMouseDown={(e) => {
            e.preventDefault(); 
            handleLookupWord(floatingBtn.text);
          }}
        >
          <span>🔍</span> Define
        </button>
      )}

      {view === ViewType.DAILY && <DailyLessonOverlay onComplete={resetToHome} />}

      {/* Header Area */}
      {view !== ViewType.REHEARSAL || rehearsalStep === 'SELECT' ? (
        <div className="flex-none pt-6 pb-4 px-6 flex flex-col items-center w-full gap-5">
          {view === ViewType.HOME ? (
            <>
              <WeeklyStreakBar 
                logs={realityLogs} 
                onLogClick={() => setIsRealityModalOpen(true)} 
                onDayClick={(log) => setSelectedHistoryLog(log)}
              />
              <div className="flex flex-col items-center gap-4 w-full">
                <Avatar mood={mood} size="w-20 h-20" />
                <div className="w-full">
                  <SpeechBubble text={message} subtext={subMessage} isLoading={loading} />
                </div>
              </div>
            </>
          ) : (
            <>
              <Avatar mood={mood} />
              <div className="mt-2 w-full">
                <SpeechBubble text={message} subtext={subMessage} isLoading={loading} />
              </div>
            </>
          )}
        </div>
      ) : rehearsalStep === 'CHAT' ? (
        <div className="flex-none bg-white w-full px-4 py-4 flex items-center justify-between shadow-sm border-b border-pink-100 z-50 sticky top-0">
          <div className="flex items-center gap-3">
             <button 
               onClick={handleBackToScenarios}
               className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 active:scale-90 transition-all text-gray-500"
               aria-label="Back to scenarios"
             >
               <span className="text-2xl font-light">←</span>
             </button>
             
             <div className="flex items-center gap-3 border-l border-gray-100 pl-2">
               <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center text-xl">🤵‍♂️</div>
               <div>
                 <p className="font-bold text-gray-800 leading-none text-sm">{currentScenario?.title}</p>
                 <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest mt-1">Live Interaction</p>
               </div>
             </div>
          </div>
          <button 
            onClick={handleFinishRoleplay}
            className="bg-red-50 text-red-500 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-100 transition-all border border-red-100"
          >
            Review 🏁
          </button>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 w-full flex flex-col relative">
        
        {view === ViewType.HOME && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 animate-fadeIn min-h-[1rem]">
          </div>
        )}

        {view === ViewType.EMERGENCY && !selectedEmergency && (
          <div className="px-6 grid grid-cols-3 gap-3 w-full mt-4 animate-fadeIn pb-10">
            {EMERGENCY_PHRASES.map((p) => (
              <button key={p.label} onClick={() => handleEmergencyClick(p)} className="bg-white p-3 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col items-center border border-pink-100">
                <span className="text-2xl mb-1">{p.icon}</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {view === ViewType.REHEARSAL && rehearsalStep === 'SELECT' && (
          <div className="px-6 flex flex-col w-full animate-fadeIn">
            <p className="text-center text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-4">Scenario Library</p>
            <div className="flex flex-col gap-3 pb-20">
              {dbScenarios.map((s) => (
                <button key={s.id} onClick={() => startRehearsal(s)} className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center gap-4 border border-blue-50 text-left">
                  <span className="text-2xl">{s.emoji}</span>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-700 block text-sm">{s.title}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-tighter">Tap to speak</span>
                  </div>
                  <span className="text-pink-300">➔</span>
                </button>
              ))}
              <button onClick={handleAddCustomScenario} className="bg-gray-100 border-2 border-dashed border-gray-300 p-5 rounded-2xl shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-3 text-gray-500 font-bold mt-2">
                <span className="text-xl">➕</span>
                <span>+ Add New Scenario</span>
              </button>
            </div>
          </div>
        )}

        {view === ViewType.REHEARSAL && rehearsalStep === 'CHAT' && (
          <div className="flex-1 flex flex-col bg-[#efeae2] relative h-full">
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
            
            <div className="flex-1 p-4 space-y-3 z-10 min-h-[300px]">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideUp`}>
                  <div className={`max-w-[85%] px-4 py-2 rounded-2xl shadow-sm relative ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-200'}`}>
                    <p className="text-sm leading-relaxed">
                      {msg.role === 'model' ? makeWordsClickable(msg.parts[0].text) : msg.parts[0].text}
                    </p>
                    <div className={`absolute top-0 w-3 h-3 ${msg.role === 'user' ? '-right-2 bg-blue-500 clip-path-right' : '-left-2 bg-white clip-path-left'}`} />
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                   <div className="bg-white px-4 py-3 rounded-2xl shadow-sm border border-gray-200 flex gap-1">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                   </div>
                </div>
              )}
              <div ref={chatEndRef} className="pb-24" />
            </div>

            {/* Chat Input Area (Fixed-like at bottom of rehearsal screen) */}
            <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-md p-4 border-t border-gray-200 z-50 flex items-end gap-2">
              <button 
                onClick={toggleRecording}
                className={`flex-none w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md active:scale-90 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600'}`}
              >
                <span className="text-xl">{isRecording ? '🛑' : '🎙️'}</span>
              </button>
              
              <div className="flex-1 relative">
                <textarea 
                  rows={1}
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type English..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-3xl px-5 py-3 outline-none focus:ring-2 ring-blue-300 transition-all text-sm resize-none"
                  style={{ maxHeight: '100px' }}
                />
              </div>

              <button 
                onClick={() => handleRehearsalSubmit()}
                disabled={!userInput.trim() || loading}
                className={`flex-none w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md active:scale-90 ${userInput.trim() ? 'bg-blue-500 text-white' : 'bg-gray-300 text-white opacity-50'}`}
              >
                <span className="text-xl transform rotate-45">🚀</span>
              </button>
            </div>
          </div>
        )}

        {view === ViewType.REHEARSAL && rehearsalStep === 'FEEDBACK' && (
          <div className="flex-1 flex flex-col p-6 animate-fadeIn pb-20">
             <div className="bg-white rounded-3xl shadow-xl border border-pink-100 p-8">
               <div className="flex flex-col items-center gap-4 mb-6">
                 <div className="text-5xl">📋</div>
                 <h2 className="text-2xl font-bold text-gray-800">Session Review</h2>
                 <div className="h-1 w-20 bg-pink-200 rounded-full" />
               </div>
               
               <div className="prose prose-pink text-gray-700 leading-relaxed whitespace-pre-line text-sm">
                 {sessionFeedback}
               </div>

               <button 
                 onClick={resetToHome}
                 className="mt-8 w-full bg-pink-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-all"
               >
                 Take a break ❤️
               </button>
             </div>
          </div>
        )}
      </div>

      {/* Footer Area */}
      {(view !== ViewType.REHEARSAL || rehearsalStep === 'SELECT') && (
        <div className="flex-none w-full safe-area-bottom p-6 pt-0 bg-pink-50 pb-12 mt-auto">
          {view === ViewType.HOME ? (
            <div className="grid grid-cols-2 gap-3">
              <button onClick={handleDailyMission} className="bg-yellow-400 text-white py-4 rounded-full shadow-lg flex items-center justify-center gap-2 hover:bg-yellow-500 active:scale-95 border-b-2 border-yellow-600">
                <span className="text-xl">☀️</span>
                <span className="text-xs font-bold">Daily Lesson</span>
              </button>
              <button onClick={() => { setView(ViewType.EMERGENCY); setMessage("Which situation do you need help with?"); setMood('cool'); }} className="bg-red-400 text-white py-4 rounded-full shadow-lg flex items-center justify-center gap-2 hover:bg-red-500 active:scale-95 border-b-2 border-red-600">
                <span className="text-xl">🆘</span>
                <span className="text-xs font-bold">SOS Help</span>
              </button>
              <button onClick={() => { setView(ViewType.REHEARSAL); setMood('studious'); setRehearsalStep('SELECT'); }} className="bg-blue-400 text-white py-4 rounded-full shadow-lg flex items-center justify-center gap-2 hover:bg-blue-500 active:scale-95 border-b-2 border-blue-600">
                <span className="text-xl">🎙️</span>
                <span className="text-xs font-bold">Roleplay</span>
              </button>
              <button onClick={handleComfort} className="bg-purple-400 text-white py-4 rounded-full shadow-lg flex items-center justify-center gap-2 hover:bg-purple-500 active:scale-95 border-b-2 border-purple-600">
                <span className="text-xl">❤️</span>
                <span className="text-xs font-bold">Comfort</span>
              </button>
            </div>
          ) : (
            <button onClick={resetToHome} className="w-full bg-gray-800 text-white py-4 rounded-full shadow-lg font-bold text-lg hover:bg-gray-900 active:scale-95 flex items-center justify-center gap-2">
               Back Home 🏠
            </button>
          )}
        </div>
      )}
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); opacity: 1; }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-bounceIn { animation: bounceIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .clip-path-right { clip-path: polygon(0 0, 0 100%, 100% 0); }
        .clip-path-left { clip-path: polygon(100% 0, 100% 100%, 0 0); }
        .clickable-word {
          cursor: pointer;
          display: inline-block;
          border-bottom: 1px dashed transparent;
        }
        .clickable-word:hover {
          border-bottom-color: currentColor;
          text-decoration: none;
        }
        ::selection {
          background-color: rgba(59, 130, 246, 0.2);
        }
      `}</style>
      <div className="fixed top-10 left-6 text-pink-200 text-4xl opacity-10 select-none animate-pulse pointer-events-none">💖</div>
      <div className="fixed top-1/2 right-6 text-pink-200 text-4xl opacity-10 select-none animate-pulse delay-700 pointer-events-none">✨</div>
      <div className="fixed bottom-40 left-10 text-pink-200 text-4xl opacity-10 select-none animate-bounce pointer-events-none">📚</div>
    </div>
  );
};

export default App;
