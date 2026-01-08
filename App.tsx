
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import CameraStage from './components/CameraStage';
import Controls from './components/Controls';
import ReviewModal from './components/ReviewModal';
import { Vegetable, PerformanceStats } from './types';
import { audioService } from './services/audioService';
import { getConductorFeedback } from './services/geminiService';

const App: React.FC = () => {
  const [activeVeggie, setActiveVeggie] = useState<Vegetable | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [veggiesUsed, setVeggiesUsed] = useState<Set<string>>(new Set());
  const [performanceReview, setPerformanceReview] = useState<PerformanceStats | null>(null);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const handleStart = () => {
    audioService.init();
    setHasStarted(true);
  };

  const handleVeggieSelect = (v: Vegetable) => {
    setActiveVeggie(v);
    if (isRecording) {
      setVeggiesUsed(prev => new Set(prev).add(v.name));
    }
    // Little introductory "boop"
    audioService.playNote(v.type, 0.5);
  };

  const handleToggleRecording = async () => {
    if (!isRecording) {
      setIsRecording(true);
      setSessionStartTime(Date.now());
      setVeggiesUsed(activeVeggie ? new Set([activeVeggie.name]) : new Set());
    } else {
      setIsRecording(false);
      const duration = (Date.now() - (sessionStartTime || Date.now())) / 1000;
      setIsLoadingReview(true);
      
      const feedback = await getConductorFeedback(Array.from(veggiesUsed));
      setPerformanceReview({
        title: feedback.title || "Unknown Symphony",
        conductorReview: feedback.conductorReview || "Interesting...",
        duration: duration,
        veggiesUsed: Array.from(veggiesUsed)
      });
      setIsLoadingReview(false);
    }
  };

  const handleSurprise = () => {
    audioService.playSurprise();
    // In a real app, this could trigger a random visual effect or Gemini-generated sound description
  };

  if (!hasStarted) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-yellow-400 p-6 text-center">
        <div className="bg-white p-10 rounded-[50px] shadow-2xl border-8 border-green-500 max-w-md transform -rotate-2">
          <span className="text-8xl block mb-6 animate-bounce">🥗</span>
          <h1 className="text-5xl font-bungee text-green-600 mb-4 leading-tight">Welcome to the Symphony!</h1>
          <p className="text-xl text-green-800 font-bold mb-8">Grab your produce and let's make some music.</p>
          <button 
            onClick={handleStart}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bungee text-2xl px-12 py-5 rounded-full transition-all shadow-xl hover:scale-105 active:scale-95"
          >
            Start the Concert
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-yellow-50 overflow-y-auto">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col gap-8 max-w-4xl">
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bungee text-green-700">Maestro's Stage</h2>
              <p className="text-sm font-bold text-gray-500 italic">Wave your produce to play the instrument!</p>
            </div>
            {isRecording && (
              <div className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-xs font-black animate-pulse flex items-center gap-2">
                <span className="w-2 h-2 bg-red-600 rounded-full"></span> LIVE
              </div>
            )}
          </div>
          <CameraStage 
            activeVeggie={activeVeggie} 
            onMotion={() => {}} // Motion handling is internal to stage now for efficiency
            isRecording={isRecording}
          />
        </section>

        <section className="mb-12">
          <Controls 
            onSelect={handleVeggieSelect} 
            selectedId={activeVeggie?.id}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
            onSurprise={handleSurprise}
          />
        </section>
      </main>

      {isLoadingReview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/80 backdrop-blur-md">
          <div className="text-center">
            <div className="inline-block animate-spin text-6xl mb-4">🥕</div>
            <p className="font-bungee text-2xl text-green-600">Conductor is writing notes...</p>
          </div>
        </div>
      )}

      {performanceReview && (
        <ReviewModal 
          stats={performanceReview} 
          onClose={() => setPerformanceReview(null)} 
        />
      )}

      <footer className="p-4 bg-white border-t text-center text-xs font-bold text-gray-400 uppercase tracking-widest">
        Vegetable Symphony &copy; 2024 • Powered by AI Produce
      </footer>
    </div>
  );
};

export default App;
