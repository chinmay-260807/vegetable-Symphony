
import React from 'react';
import { VEGETABLES } from '../constants';
import { Vegetable } from '../types';

interface ControlsProps {
  onSelect: (v: Vegetable) => void;
  selectedId?: string;
  isRecording: boolean;
  onToggleRecording: () => void;
  onSurprise: () => void;
}

const Controls: React.FC<ControlsProps> = ({ onSelect, selectedId, isRecording, onToggleRecording, onSurprise }) => {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-yellow-200">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap justify-center gap-3">
          {VEGETABLES.map((v) => (
            <button
              key={v.id}
              onClick={() => onSelect(v)}
              className={`
                group relative flex flex-col items-center p-4 rounded-2xl transition-all duration-300 transform
                ${selectedId === v.id 
                  ? 'bg-green-500 text-white scale-110 rotate-3 shadow-lg' 
                  : 'bg-yellow-50 hover:bg-yellow-100 hover:-translate-y-1'
                }
              `}
            >
              <span className="text-4xl mb-2 group-hover:scale-125 transition-transform">{v.emoji}</span>
              <span className="text-xs font-bold uppercase tracking-wider">{v.type}</span>
              {selectedId === v.id && (
                <div className="absolute -top-2 -right-2 bg-white text-green-600 rounded-full w-6 h-6 flex items-center justify-center text-[10px] font-black border-2 border-green-500">
                  ✓
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-center border-t pt-6">
          <button
            onClick={onToggleRecording}
            className={`
              flex items-center gap-3 px-8 py-3 rounded-full font-bungee text-lg shadow-lg transition-all
              ${isRecording 
                ? 'bg-red-500 text-white hover:bg-red-600 scale-105' 
                : 'bg-white text-green-600 border-4 border-green-500 hover:bg-green-50'
              }
            `}
          >
            {isRecording ? '⏹ Stop & Review' : '⏺ Record Session'}
          </button>

          <button
            onClick={onSurprise}
            className="flex items-center gap-3 px-8 py-3 bg-orange-500 text-white rounded-full font-bungee text-lg shadow-lg hover:bg-orange-600 transition-all hover:rotate-2"
          >
            🪄 Random Surprise
          </button>
        </div>
      </div>
    </div>
  );
};

export default Controls;
