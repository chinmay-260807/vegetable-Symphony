
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="p-4 flex justify-between items-center bg-white border-b-4 border-yellow-200">
      <div className="flex items-center gap-3">
        <span className="text-4xl animate-bounce">🥕</span>
        <h1 className="text-2xl font-bungee text-green-600 tracking-tight">
          Vegetable <span className="text-orange-500 underline decoration-wavy">Symphony</span>
        </h1>
        <span className="text-4xl animate-bounce" style={{ animationDelay: '0.2s' }}>🥦</span>
      </div>
      <div className="hidden md:block text-sm font-bold text-gray-500 italic">
        "Produce the Sound!"
      </div>
    </header>
  );
};

export default Header;
