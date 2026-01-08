
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { InstrumentType, Vegetable } from '../types';
import { audioService } from '../services/audioService';

interface Particle {
  id: number;
  x: number;
  y: number;
  content: string;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface CameraStageProps {
  activeVeggie: Vegetable | null;
  onMotion: (intensity: number) => void;
  isRecording: boolean;
}

const NOTES = ['♪', '♫', '♬', '♩', '✨', '⭐'];

const CameraStage: React.FC<CameraStageProps> = ({ activeVeggie, onMotion, isRecording }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevFrameRef = useRef<ImageData | null>(null);
  const glowTimeoutRef = useRef<number | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [veggieScale, setVeggieScale] = useState(1);
  const [isGlowing, setIsGlowing] = useState(false);
  const particleIdCounter = useRef(0);

  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' }, 
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError("Camera access denied! Can't conduct without eyes.");
        console.error(err);
      }
    }
    setupCamera();
    
    return () => {
      if (glowTimeoutRef.current) window.clearTimeout(glowTimeoutRef.current);
    };
  }, []);

  // Particle and Veggie Animation Loop
  useEffect(() => {
    const timer = setInterval(() => {
      setParticles(prev => prev
        .map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.15, // gravity
          life: p.life - 0.025
        }))
        .filter(p => p.life > 0)
      );
      
      setVeggieScale(prev => Math.max(1, prev - 0.05));
    }, 30);
    return () => clearInterval(timer);
  }, []);

  const spawnParticles = (intensity: number) => {
    if (intensity < 0.15) return;
    
    // Impact visual feedback
    setVeggieScale(1 + intensity * 0.8);
    
    // Trigger the glowing pulse for high intensity
    if (intensity > 0.5) {
      setIsGlowing(true);
      if (glowTimeoutRef.current) window.clearTimeout(glowTimeoutRef.current);
      glowTimeoutRef.current = window.setTimeout(() => setIsGlowing(false), 800);
    }

    const count = Math.floor(intensity * 8);
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const isSpark = Math.random() > 0.5;
      newParticles.push({
        id: particleIdCounter.current++,
        x: 50 + (Math.random() - 0.5) * 10,
        y: 50 + (Math.random() - 0.5) * 10,
        content: isSpark ? (Math.random() > 0.5 ? '✨' : '⭐') : NOTES[Math.floor(Math.random() * NOTES.length)],
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.8) * 8,
        life: 1.0,
        color: activeVeggie?.color || '#fbbf24',
        size: isSpark ? 15 + Math.random() * 20 : 25 + Math.random() * 30
      });
    }
    setParticles(prev => [...prev, ...newParticles].slice(-40));
  };

  const detectMotion = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    const currentFrame = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);

    if (prevFrameRef.current) {
      let diff = 0;
      for (let i = 0; i < currentFrame.data.length; i += 4) {
        const rDiff = Math.abs(currentFrame.data[i] - prevFrameRef.current.data[i]);
        const gDiff = Math.abs(currentFrame.data[i + 1] - prevFrameRef.current.data[i + 1]);
        const bDiff = Math.abs(currentFrame.data[i + 2] - prevFrameRef.current.data[i + 2]);
        if (rDiff + gDiff + bDiff > 130) {
          diff++;
        }
      }

      const totalPixels = canvasRef.current.width * canvasRef.current.height;
      const motionRatio = diff / totalPixels;

      if (motionRatio > 0.012) {
        const intensity = Math.min(1, motionRatio * 18);
        onMotion(intensity);
        if (activeVeggie) {
          audioService.playNote(activeVeggie.type, intensity);
          spawnParticles(intensity);
        }
      }
    }

    prevFrameRef.current = currentFrame;
    requestAnimationFrame(detectMotion);
  }, [activeVeggie, onMotion]);

  useEffect(() => {
    const animId = requestAnimationFrame(detectMotion);
    return () => cancelAnimationFrame(animId);
  }, [detectMotion]);

  return (
    <div className={`
      relative w-full aspect-video md:aspect-[16/9] bg-black rounded-[40px] overflow-hidden shadow-2xl transition-all duration-700 ease-in-out
      ${isGlowing ? 'border-[12px] border-yellow-400 scale-[1.03]' : 'border-8 border-white'}
    `}>
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-red-100 text-red-600 p-8 text-center">
          <p className="font-bold text-xl font-bungee">{error}</p>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover transition-all duration-700 ease-in-out ${isGlowing ? 'animate-video-glow' : 'grayscale brightness-110 contrast-125'}`}
            style={{ 
              filter: isGlowing 
                ? 'none' // Handled by animation keyframe
                : 'sepia(0.2) hue-rotate(-10deg) saturate(1.5)' 
            }}
          />
          <canvas ref={canvasRef} className="hidden" width="160" height="120" />
          
          {/* Particles Layer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {particles.map(p => (
              <div
                key={p.id}
                className="absolute font-bold transition-opacity"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  color: p.color,
                  opacity: p.life,
                  fontSize: `${p.size * p.life}px`,
                  transform: `translate(-50%, -50%) rotate(${p.life * 720}deg)`,
                  textShadow: '0 0 10px rgba(255,255,255,0.8)'
                }}
              >
                {p.content}
              </div>
            ))}
          </div>

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {activeVeggie && (
              <div 
                className="transition-transform duration-75 ease-out drop-shadow-[0_20px_20px_rgba(0,0,0,0.4)]"
                style={{ transform: `scale(${veggieScale})` }}
              >
                <div className="text-[140px] md:text-[220px] animate-float">
                  {activeVeggie.emoji}
                </div>
              </div>
            )}
            {!activeVeggie && (
              <div className="text-white text-center animate-pulse drop-shadow-2xl">
                <p className="text-8xl mb-6">🥕</p>
                <p className="text-3xl font-bungee tracking-wider">Maestro, pick your instrument!</p>
              </div>
            )}
          </div>

          {isRecording && (
            <div className="absolute top-6 left-6 flex items-center gap-3 bg-red-600 text-white px-5 py-2 rounded-full animate-pulse font-bungee uppercase text-sm shadow-[0_0_20px_rgba(220,38,38,0.5)] border-2 border-white">
              <span className="w-3 h-3 bg-white rounded-full"></span> RECORDING
            </div>
          )}

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-xl px-8 py-3 rounded-3xl border-2 border-green-500 text-green-700 font-bungee text-lg shadow-2xl flex items-center gap-4 transition-all hover:scale-105">
            <span className="animate-bounce">🥕</span>
            {activeVeggie ? activeVeggie.name : 'Waiting for the Show...'}
            <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>🥦</span>
          </div>
        </>
      )}
    </div>
  );
};

export default CameraStage;
