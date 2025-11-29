import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
            M
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight flex flex-col sm:flex-row sm:items-baseline sm:gap-2 leading-none">
            Manga Translator
            <span className="text-xs font-medium text-slate-400 font-mono tracking-wide">(by RivDedz)</span>
          </h1>
        </div>
        <div className="text-sm text-slate-500 hidden sm:block">
          Powered by Gemini 2.5 Flash
        </div>
      </div>
    </header>
  );
};

export default Header;