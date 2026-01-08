
import React from 'react';
import { PerformanceStats } from '../types';

interface ReviewModalProps {
  stats: PerformanceStats;
  onClose: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ stats, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden border-8 border-yellow-300 transform rotate-1">
        <div className="p-8">
          <div className="text-center mb-6">
            <span className="text-6xl mb-4 inline-block">🏆</span>
            <h2 className="text-3xl font-bungee text-orange-600 leading-tight">
              {stats.title}
            </h2>
            <div className="h-2 w-24 bg-green-500 mx-auto mt-2 rounded-full"></div>
          </div>
          
          <div className="bg-yellow-50 p-6 rounded-3xl mb-6 relative italic text-gray-700 leading-relaxed text-lg border-2 border-dashed border-orange-200">
            <span className="absolute -top-4 -left-2 text-6xl text-orange-300 opacity-50">"</span>
            {stats.conductorReview}
            <span className="absolute -bottom-10 -right-2 text-6xl text-orange-300 opacity-50 rotate-180">"</span>
          </div>

          <div className="flex justify-center gap-4 text-xs font-bold uppercase text-gray-500 tracking-widest mb-8">
            <span>{Math.floor(stats.duration)} Seconds</span>
            <span>•</span>
            <span>{stats.veggiesUsed.length} Instruments</span>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bungee text-xl py-4 rounded-3xl transition-all shadow-lg hover:translate-y-1"
          >
            Play Again!
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
