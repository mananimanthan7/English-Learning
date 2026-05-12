"use client";

import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  Copy, 
  Share2, 
  ChevronRight, 
  ChevronLeft,
  Sparkles,
  Trophy,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  "greetings", "office communication", "shopping", "travel", 
  "phone calls", "family conversations", "casual chat", 
  "professional communication", "emotional expressions", "real-life situations"
];

const STAGES = ["Beginner", "Easy", "Medium", "Hard", "Advanced"];

export default function Home() {
  const [sentence, setSentence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [count, setCount] = useState(0);
  const [difficulty, setDifficulty] = useState("Beginner");

  useEffect(() => {
    const savedCount = localStorage.getItem('ai_english_count');
    const savedHistory = localStorage.getItem('ai_english_history');
    
    if (savedCount) setCount(parseInt(savedCount));
    
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory);
      if (parsedHistory.length > 0) {
        setHistory(parsedHistory);
        setSentence(parsedHistory[parsedHistory.length - 1]);
        setCurrentIndex(parsedHistory.length - 1);
        setLoading(false);
      } else {
        generateNewSentence([]);
      }
    } else {
      generateNewSentence([]);
    }
  }, []);

  useEffect(() => {
    const stageIndex = Math.min(Math.floor(count / 10), STAGES.length - 1);
    setDifficulty(STAGES[stageIndex]);
  }, [count]);

  const generateNewSentence = async (currentHistory = history) => {
    setLoading(true);
    try {
      const randomCategory = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          difficulty, 
          category: randomCategory,
          history: currentHistory.map(s => s.english).slice(-10) 
        }),
      });

      const data = await response.json();
      
      const newHistory = [...currentHistory, data];
      setHistory(newHistory);
      setSentence(data);
      setCurrentIndex(newHistory.length - 1);
      
      const newCount = count + 1;
      setCount(newCount);
      
      localStorage.setItem('ai_english_count', newCount.toString());
      localStorage.setItem('ai_english_history', JSON.stringify(newHistory));
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < history.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSentence(history[nextIndex]);
    } else {
      generateNewSentence();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      setSentence(history[prevIndex]);
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const shareOnWhatsApp = () => {
    const text = `Learn this English sentence:\n\nEnglish: ${sentence.english}\nGujarati: ${sentence.gujarati}\n\nLevel: ${sentence.difficulty}\nCategory: ${sentence.category}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col items-center justify-center p-4 md:p-8 font-sans relative overflow-hidden">
      <div className="mesh-bg opacity-[0.05]"></div>
      <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-2xl w-full flex flex-col sm:flex-row items-center sm:justify-between gap-6 sm:gap-0 mb-8 md:mb-12 relative z-10 px-4">
        <div className="flex items-center gap-3">
          <motion.div whileHover={{ rotate: 15 }} className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20">
            <Sparkles className="text-white w-5 h-5 md:w-6 md:h-6" />
          </motion.div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-outfit tracking-tight text-slate-800">EnglishAI</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <p className="text-[9px] md:text-[10px] uppercase tracking-widest text-gray-400 font-black">AI Live</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center sm:items-end">
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-black text-primary bg-white px-4 py-2 md:py-2.5 rounded-xl md:rounded-2xl shadow-sm border border-gray-100 uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 md:w-4 md:h-4 text-yellow-500" />
            <span>{difficulty} Level</span>
          </div>
          <p className="text-[9px] md:text-[10px] text-gray-400 mt-1.5 md:mt-2 font-bold uppercase tracking-tighter">Sentences Mastered: {count}</p>
        </div>
      </div>

      <div className="max-w-2xl w-full relative z-10">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-12 md:p-20 shadow-2xl card-shadow border border-white flex flex-col items-center justify-center min-h-[450px] text-center">
              <div className="loader mb-8"></div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2 font-outfit">Generating Magic...</h2>
              <p className="text-sm text-gray-400 max-w-[200px]">Crafting a natural conversation for you</p>
            </motion.div>
          ) : (
            <motion.div key={sentence?.english || 'empty'} initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -30, scale: 0.98 }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="bg-white/90 backdrop-blur-2xl rounded-[2rem] md:rounded-[3rem] p-6 md:p-14 shadow-2xl card-shadow border border-white flex flex-col min-h-[480px] md:min-h-[500px] relative overflow-hidden">
              {sentence?.isDemo && (
                <div className="absolute top-0 left-0 w-full bg-amber-50 text-amber-700 text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] py-2 text-center border-b border-amber-100 px-4">
                  {sentence?.error || "Demo Mode: Add API Key to .env.local"}
                </div>
              )}
              <div className="flex items-center justify-between mb-10 mt-4">
                <span className="px-5 py-2 bg-slate-50 text-slate-500 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] border border-slate-100">{sentence?.category}</span>
                <span className="text-[8px] md:text-[10px] font-bold text-gray-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 md:w-3.5 h-3 md:h-3.5 text-green-500" /> 
                  <span className="uppercase tracking-widest text-[8px] md:text-[10px]">Progressive Stage {Math.floor(count / 10) + 1}</span>
                </span>
              </div>
              <div className="flex-1 space-y-12 flex flex-col justify-center">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-6 md:w-8 h-[1px] bg-primary/20"></span>
                    <p className="text-primary/60 text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em]">English Phrase</p>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold font-outfit text-slate-800 leading-[1.15] tracking-tight">{sentence?.english}</h2>
                </div>
                <div className="space-y-5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 md:w-8 h-[1px] bg-slate-200"></span>
                    <p className="text-slate-400 text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em]">Gujarati Translation</p>
                  </div>
                  <h3 className="text-4xl md:text-6xl font-bold text-slate-900 leading-[1.3] tracking-wide">{sentence?.gujarati}</h3>
                </div>
                {sentence?.explanation && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-indigo-50/50 border border-indigo-100/50 rounded-[2rem] p-5 flex gap-4 items-start">
                    <div className="w-5 md:w-6 h-5 md:h-6 bg-indigo-100 rounded-lg md:rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-3 md:w-3.5 h-3 md:h-3.5 text-indigo-600" />
                    </div>
                    <p className="text-[11px] md:text-[13px] text-indigo-900/70 font-medium leading-relaxed italic">“{sentence?.explanation}”</p>
                  </motion.div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3 md:gap-5 mt-10 md:mt-14">
                <motion.button whileHover={{ y: -4, backgroundColor: "#eef2ff" }} whileTap={{ scale: 0.96 }} onClick={() => speak(sentence?.english)} className="flex flex-col items-center justify-center p-3 md:p-5 rounded-2xl md:rounded-[2rem] bg-slate-50 transition-all border border-transparent hover:border-indigo-100 text-slate-600 hover:text-indigo-600">
                  <Volume2 className="w-6 h-6 md:w-7 md:h-7 mb-1.5 md:mb-2.5" />
                  <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">Listen</span>
                </motion.button>
                <motion.button whileHover={{ y: -4, backgroundColor: "#eef2ff" }} whileTap={{ scale: 0.96 }} onClick={() => copyToClipboard(sentence?.english)} className="flex flex-col items-center justify-center p-3 md:p-5 rounded-2xl md:rounded-[2rem] bg-slate-50 transition-all border border-transparent hover:border-indigo-100 text-slate-600 hover:text-indigo-600">
                  <Copy className="w-6 h-6 md:w-7 md:h-7 mb-1.5 md:mb-2.5" />
                  <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">Copy</span>
                </motion.button>
                <motion.button whileHover={{ y: -4, backgroundColor: "#f0fdf4" }} whileTap={{ scale: 0.96 }} onClick={shareOnWhatsApp} className="flex flex-col items-center justify-center p-3 md:p-5 rounded-2xl md:rounded-[2rem] bg-slate-50 transition-all border border-transparent hover:border-green-100 text-slate-600 hover:text-green-600">
                  <Share2 className="w-6 h-6 md:w-7 md:h-7 mb-1.5 md:mb-2.5" />
                  <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">Share</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex gap-3 md:gap-5 mt-8 md:mt-10">
          <motion.button whileHover={{ x: -4 }} whileTap={{ scale: 0.98 }} onClick={handlePrev} disabled={currentIndex <= 0 || loading} className="flex-1 bg-white/80 backdrop-blur-sm border border-white p-5 md:p-7 rounded-3xl md:rounded-[2.5rem] flex items-center justify-center text-slate-400 hover:text-primary hover:shadow-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm font-bold text-xs md:text-sm uppercase tracking-widest">
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 mr-2 md:mr-3" />
            <span>Back</span>
          </motion.button>
          <motion.button whileHover={{ scale: 1.02, boxShadow: "0 20px 40px -10px rgba(99, 102, 241, 0.4)" }} whileTap={{ scale: 0.98 }} onClick={handleNext} disabled={loading} className="flex-[2] bg-primary text-white p-5 md:p-7 rounded-3xl md:rounded-[2.5rem] flex items-center justify-center font-black text-base md:text-lg transition-all shadow-2xl shadow-primary/30 group">
            <span className="uppercase tracking-[0.1em]">Next Sentence</span>
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 ml-2 md:ml-3 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>
      </div>

      <div className="max-w-2xl w-full mt-14 space-y-3 px-6 relative z-10">
        <div className="flex justify-between items-center text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
          <span>{difficulty} Path</span>
          <span>{count % 10}/10 to next Level</span>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-white">
          <motion.div initial={{ width: 0 }} animate={{ width: `${(count % 10) * 10}%` }} transition={{ type: "spring", damping: 20 }} className="h-full bg-gradient-to-r from-primary to-indigo-400 rounded-full" />
        </div>
      </div>

      <footer className="mt-16 md:mt-20 py-8 text-slate-300 text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] flex flex-wrap justify-center items-center gap-x-6 gap-y-4 relative z-10 px-6 text-center">
        <span className="hover:text-primary transition-colors cursor-default whitespace-nowrap">No Login</span>
        <span className="hidden sm:block w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
        <span className="hover:text-primary transition-colors cursor-default whitespace-nowrap">AI Driven</span>
        <span className="hidden sm:block w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
        <span className="hover:text-primary transition-colors cursor-default whitespace-nowrap">Pure Learning</span>
      </footer>
    </main>
  );
}
